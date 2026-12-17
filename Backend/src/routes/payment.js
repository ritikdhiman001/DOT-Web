import express from "express";
import prisma from "../../PrismaClient.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { razorpay } from "../config/razorpay.js";
import crypto from "crypto";

const router = express.Router();

// CREATE ORDER / FREE ENROLLMENT
router.post("/create-order", verifyToken, async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.userId;
    const id = Number(courseId);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid Course ID",
      });
    }

    const course = await prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course Not Found",
      });
    }

    const existingOrder = await prisma.order.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId: id,
        },
      },
    });

    // Prevent duplicate purchase
    if (existingOrder?.status === "PAID") {
      return res.status(200).json({
        success: true,
        alreadyPurchased: true,
        message: "Course Already Purchased",
      });
    }

    // FREE COURSE
    if (course.type === "FREE" || course.price === 0) {
      await prisma.order.upsert({
        where: {
          userId_courseId: {
            userId,
            courseId: id,
          },
        },
        update: {
          amount: 0,
          status: "PAID",
          razorpayOrderId: null,
          paymentId: null,
          signature: null,
        },
        create: {
          userId,
          courseId: id,
          amount: 0,
          status: "PAID",
        },
      });

      return res.status(200).json({
        success: true,
        free: true,
        message: "Enrolled Successfully",
      });
    }

    // PAID COURSE
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(Number(course.price) * 100),
      currency: "INR",
      receipt: `course_${id}_${Date.now()}`,
    });

    // Create or update the user's pending order
    await prisma.order.upsert({
      where: {
        userId_courseId: {
          userId,
          courseId: id,
        },
      },
      update: {
        amount: course.price,
        status: "PENDING",
        razorpayOrderId: razorpayOrder.id,
        paymentId: null,
        signature: null,
      },
      create: {
        userId,
        courseId: id,
        amount: course.price,
        status: "PENDING",
        razorpayOrderId: razorpayOrder.id,
      },
    });

    return res.status(200).json({
      success: true,
      order: razorpayOrder,
      course,
    });
  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// VERIFY PAYMENT
router.post("/verify", verifyToken, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      courseId,
    } = req.body;

    const userId = req.user.userId;
    const id = Number(courseId);

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Payment Details",
      });
    }

    // Find the exact pending order belonging to this user
    const pendingOrder = await prisma.order.findFirst({
      where: {
        userId,
        courseId: id,
        razorpayOrderId: razorpay_order_id,
        status: "PENDING",
      },
    });

    if (!pendingOrder) {
      return res.status(409).json({
        success: false,
        message: "Order not found or payment already processed",
      });
    }

    // Verify Razorpay signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Payment Signature",
      });
    }

    // Update only if the order is still pending
    const updateResult = await prisma.order.updateMany({
      where: {
        id: pendingOrder.id,
        userId,
        status: "PENDING",
        razorpayOrderId: razorpay_order_id,
      },
      data: {
        status: "PAID",
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
      },
    });

    if (updateResult.count === 0) {
      return res.status(409).json({
        success: false,
        message: "Payment already processed",
      });
    }

    const updatedOrder = await prisma.order.findUnique({
      where: {
        id: pendingOrder.id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Payment Verified Successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Payment Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
