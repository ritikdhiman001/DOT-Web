import PDFDocument from "pdfkit";
import prisma from "../../../PrismaClient.js";

// Check purchase and course completion, then issue certificate if eligible
const getEligibleCertificate = async (userId, courseId) => {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return {
      status: 400,
      message: "Invalid Course ID",
    };
  }

  // Check paid purchase
  const purchase = await prisma.order.findFirst({
    where: {
      userId,
      courseId,
      status: "PAID",
    },
  });

  if (!purchase) {
    return {
      status: 403,
      message: "You have not purchased this course",
    };
  }

  // Fetch course with the current user's lesson progress
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        include: {
          lessons: {
            include: {
              progress: {
                where: { userId },
                select: {
                  isCompleted: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!course) {
    return {
      status: 404,
      message: "Course not found",
    };
  }

  const lessons = course.modules.flatMap((module) => module.lessons);

  const totalLessons = lessons.length;

  const completedLessons = lessons.filter(
    (lesson) => lesson.progress[0]?.isCompleted === true,
  ).length;

  // Course must contain at least one lesson
  if (totalLessons === 0 || completedLessons !== totalLessons) {
    return {
      eligible: false,
      totalLessons,
      completedLessons,
    };
  }

  // Create only once; subsequent requests return the same certificate
  const certificate = await prisma.certificate.upsert({
    where: {
      userId_courseId: {
        userId,
        courseId,
      },
    },
    update: {},
    create: {
      userId,
      courseId,
    },
  });

  return {
    eligible: true,
    course,
    certificate,
    totalLessons,
    completedLessons,
  };
};

// GET CERTIFICATE STATUS
export const getCertificateStatus = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const result = await getEligibleCertificate(req.user.userId, courseId);

    if (result.status) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      eligible: result.eligible,
      totalLessons: result.totalLessons,
      completedLessons: result.completedLessons,
      certificate: result.eligible ? result.certificate : null,
      message: result.eligible
        ? "Certificate is ready"
        : "Complete all lessons to unlock your certificate",
    });
  } catch (error) {
    console.error("Certificate Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch certificate status",
    });
  }
};

// DOWNLOAD COURSE CERTIFICATE PDF
export const downloadCertificate = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const userId = req.user.userId;

    const result = await getEligibleCertificate(userId, courseId);

    if (result.status) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    if (!result.eligible) {
      return res.status(403).json({
        success: false,
        message:
          "Complete all course lessons before downloading your certificate",
        totalLessons: result.totalLessons,
        completedLessons: result.completedLessons,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        firstName: true,
        lastName: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const studentName = [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" ");

    const { course, certificate } = result;

    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 50,
    });

    const safeCourseName = course.title.replace(/[^a-z0-9]/gi, "_");

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Certificate_${safeCourseName}.pdf"`,
    );

    doc.pipe(res);

    // Certificate design
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    doc.rect(0, 0, pageWidth, pageHeight).fill("#f8fafc");

    doc
      .lineWidth(5)
      .strokeColor("#1e40af")
      .rect(25, 25, pageWidth - 50, pageHeight - 50)
      .stroke();

    doc
      .lineWidth(1)
      .strokeColor("#93c5fd")
      .rect(36, 36, pageWidth - 72, pageHeight - 72)
      .stroke();

    doc
      .fillColor("#1e40af")
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("CERTIFICATE OF COMPLETION", 50, 90, {
        align: "center",
      });

    doc
      .fillColor("#334155")
      .font("Helvetica")
      .fontSize(18)
      .text("This certificate is proudly presented to", 50, 145, {
        align: "center",
      });

    doc
      .fillColor("#0f172a")
      .font("Helvetica-Bold")
      .fontSize(34)
      .text(studentName, 50, 190, {
        align: "center",
      });

    doc
      .fillColor("#334155")
      .font("Helvetica")
      .fontSize(17)
      .text("for successfully completing the course", 50, 250, {
        align: "center",
      });

    doc
      .fillColor("#1d4ed8")
      .font("Helvetica-Bold")
      .fontSize(25)
      .text(course.title, 65, 290, {
        align: "center",
        width: pageWidth - 130,
      });

    doc
      .fillColor("#475569")
      .font("Helvetica")
      .fontSize(12)
      .text(`Certificate ID: ${certificate.certificateNumber}`, 50, 365, {
        align: "center",
      });

    doc
      .fontSize(12)
      .text(
        `Issue Date: ${new Date(certificate.issuedAt).toLocaleDateString("en-IN")}`,
        50,
        390,
        { align: "center" },
      );

    doc
      .fillColor("#1e40af")
      .font("Helvetica-Bold")
      .fontSize(13)
      .text("DOT Council", 50, pageHeight - 100, {
        align: "center",
      });

    doc.end();
  } catch (error) {
    console.error("Certificate Download Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to download certificate",
      });
    }

    res.destroy(error);
  }
};
