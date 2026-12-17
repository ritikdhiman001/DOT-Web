import express from "express";
import { registerUser } from "../controller/user/registerUser.js";
import { loginUser } from "../controller/user/loginUser.js";
import { contactUser } from "../controller/user/contactController.js";
import {
  deleteUser,
  editUser,
  getAllUsers,
  getCoursePurchases,
  specificUser,
} from "../controller/admin/adminUserController.js";
import {
  adminlogin,
  getDashboardStats,
} from "../controller/admin/adminDashboardController.js";
import {
  addCourse,
  deleteCourse,
  getCourse,
  updateCourse,
} from "../controller/admin/courseController.js";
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

const routes = express.Router();

// ================= USER =================
routes.post("/register", registerUser);
routes.post("/login", loginUser);
routes.post("/contact", verifyToken, contactUser);
routes.get("/courses", getCourse);
routes.use("/dot", dotRoutes);

// ================= ADMIN =================
routes.post("/admin/login", adminlogin);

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
// ================= USER =================

routes.put("/admin/updateUser/:id", adminTokenVerify, editUser);
routes.delete("/admin/userDelete/:id", adminTokenVerify, deleteUser);
routes.get("/admin/specificUser/:id", adminTokenVerify, specificUser);

// ================= BLOG =================

// Admin APIs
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

export default routes;
