import prisma from "../../../PrismaClient.js";
import bcrypt from "bcrypt";
import { loginSchema } from "../../validators/loginSchema.js";
import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "crypto";

const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";

const hashToken = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

export const loginUser = async (req, res) => {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    const fieldErrors = {};

    result.error.issues.forEach((err) => {
      fieldErrors[err.path[0]] = err.message;
    });

    return res.status(400).json({
      success: false,
      errors: fieldErrors,
    });
  }

  const { email, password } = result.data;

  try {
    // 1. Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        errors: { email: "Email not registered" },
      });
    }

    // 2. Check account status
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // 3. Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        errors: { password: "Incorrect password" },
      });
    }

    // 4. Generate Access Token
    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY },
    );

    // 5. Generate Refresh Token
    const refreshToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: REFRESH_TOKEN_EXPIRY,
        jwtid: randomUUID(),
      },
    );

    // 6. Hash Refresh Token
    const tokenHash = hashToken(refreshToken);

    // 7. Save hashed Refresh Token in database
    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // 8. Cookie configuration
    const isProduction = process.env.NODE_ENV === "production";

    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
    };

    // 9. Store tokens in HttpOnly Cookies
    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 10. Remove password from user data
    const { password: _, ...userData } = user;

    // 11. Send response
    return res.status(200).json({
      success: true,
      message: "Login Successful",
      user: userData,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
