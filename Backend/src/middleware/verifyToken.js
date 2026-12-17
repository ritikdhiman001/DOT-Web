import jwt from "jsonwebtoken";

// USER TOKEN VERIFICATION (HttpOnly Cookie)
export const verifyToken = (req, res, next) => {
  const token = req.cookies?.accessToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "User Access Token Missing",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Access Token",
    });
  }
};

// ADMIN TOKEN VERIFICATION (HttpOnly Cookie)
export const adminTokenVerify = (req, res, next) => {
  const token = req.cookies?.adminAccessToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Admin Access Token Missing",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_TOKEN);

    if (decoded.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Admin Access Only",
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Admin Access Token",
    });
  }
};
