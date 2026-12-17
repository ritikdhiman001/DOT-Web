import express from "express";
import { registerUser } from "../controller/user/registerUser.js";
import { loginUser } from "../controller/user/loginUser.js";
import { refreshAccessToken } from "../controller/user/refreshToken.js";
import { logoutUser } from "../controller/user/logoutUser.js";
import { contactUser } from "../controller/user/contactController.js";

import {
  deleteUser,
  editUser,
  getAllUsers,
  getCoursePurchases,
  specificUser,
} from "../controller/admin/adminUserController.js";

import {
  addCourseLesson,
  updateCourseLesson,
  deleteCourseLesson,
} from "../controller/course/courseLessonController.js";

import {
  adminlogin,
  getDashboardStats,
} from "../controller/admin/adminDashboardController.js";

import { refreshAdminAccessToken } from "../controller/admin/adminRefreshToken.js";
import { adminLogout } from "../controller/admin/adminLogout.js";

import {
  addCourse,
  deleteCourse,
  getCourse,
  updateCourse,
} from "../controller/course/courseController.js";

import {
  addCourseModule,
  getCourseModules,
  updateCourseModule,
  deleteCourseModule,
} from "../controller/course/courseModuleController.js";

import { adminTokenVerify, verifyToken } from "../middleware/verifyToken.js";

import {
  addBlog,
  deleteBlog,
  getBlog,
  getPublishedBlogs,
  getSingleBlog,
  updateBlog,
} from "../controller/admin/blogController.js";

import { getOrder } from "../controller/admin/orderController.js";
import { getAllPayments } from "../controller/admin/paymentController.js";
import dotRoutes from "./dotRoutes.js";

import {
  getCourseLearning,
  updateLessonProgress,
} from "../controller/course/courseLearningController.js";

import {
  getCertificateStatus,
  downloadCertificate,
} from "../controller/course/courseCertificateController.js";

import {
  getMyProfile,
  updateMyProfile,
} from "../controller/user/profileController.js";

import { getUserProfile } from "../controller/user/getUserProfile.js";
import { updateUserProfile } from "../controller/user/updateUserProfile.js";

const routes = express.Router();

// ================= USER =================

routes.post("/register", registerUser);
routes.post("/login", loginUser);
routes.post("/refresh-token", refreshAccessToken);
routes.post("/logout", logoutUser);

routes.post("/contact", verifyToken, contactUser);

routes.get("/courses", getCourse);

routes.use("/dot", dotRoutes);

// USER PROFILE
routes.get("/user/profile", verifyToken, getUserProfile);
routes.put("/user/profile", verifyToken, updateUserProfile);

routes.get("/profile", verifyToken, getMyProfile);
routes.put("/profile", verifyToken, updateMyProfile);

// ================= ADMIN =================

routes.post("/admin/login", adminlogin);

// ADMIN REFRESH TOKEN & LOGOUT
routes.post("/admin/refresh-token", refreshAdminAccessToken);
routes.post("/admin/logout", adminLogout);

routes.get("/admin/users", adminTokenVerify, getAllUsers);
routes.get("/admin/dashboard-stats", adminTokenVerify, getDashboardStats);

// ================= COURSES =================

routes.post("/admin/courses", adminTokenVerify, addCourse);
routes.put("/admin/updateCourse/:id", adminTokenVerify, updateCourse);
routes.delete("/admin/deleteCourse/:id", adminTokenVerify, deleteCourse);

routes.get(
  "/admin/getCoursePurchases/:id",
  adminTokenVerify,
  getCoursePurchases,
);

// COURSE MODULES
routes.post(
  "/admin/courses/:courseId/modules",
  adminTokenVerify,
  addCourseModule,
);
routes.get(
  "/admin/courses/:courseId/modules",
  adminTokenVerify,
  getCourseModules,
);
routes.put("/admin/modules/:id", adminTokenVerify, updateCourseModule);
routes.delete("/admin/modules/:id", adminTokenVerify, deleteCourseModule);

// COURSE LESSONS
routes.post(
  "/admin/modules/:moduleId/lessons",
  adminTokenVerify,
  addCourseLesson,
);
routes.put("/admin/lessons/:id", adminTokenVerify, updateCourseLesson);
routes.delete("/admin/lessons/:id", adminTokenVerify, deleteCourseLesson);

// ADMIN USERS
routes.put("/admin/updateUser/:id", adminTokenVerify, editUser);
routes.delete("/admin/userDelete/:id", adminTokenVerify, deleteUser);
routes.get("/admin/specificUser/:id", adminTokenVerify, specificUser);

// ================= BLOG =================

routes.post("/admin/addblog", adminTokenVerify, addBlog);
routes.get("/admin/getblog", adminTokenVerify, getBlog);
routes.put("/admin/updateBlog/:id", adminTokenVerify, updateBlog);
routes.delete("/admin/deleteBlog/:id", adminTokenVerify, deleteBlog);

// Public APIs
routes.get("/blogs", getPublishedBlogs);
routes.get("/blogs/:id", getSingleBlog);

// ================= ORDERS =================

routes.get("/order/course", verifyToken, getOrder);
routes.get("/admin/payments", adminTokenVerify, getAllPayments);

// STUDENT COURSE LEARNING
routes.get("/course/:courseId/learning", verifyToken, getCourseLearning);

routes.put(
  "/course/lessons/:lessonId/progress",
  verifyToken,
  updateLessonProgress,
);

// COURSE CERTIFICATE
routes.get("/course/:courseId/certificate", verifyToken, getCertificateStatus);

routes.get(
  "/course/:courseId/certificate/download",
  verifyToken,
  downloadCertificate,
);

export default routes;
