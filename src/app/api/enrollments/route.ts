import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ApiError, withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";
import { enrollmentSchema } from "@/lib/validation/enrollment";

// POST /api/enrollments  { studentId, courseId }
export const POST = withErrorHandling(async (req) => {
  await requireRole(req, "ADMIN");
  const { studentId, courseId } = enrollmentSchema.parse(await req.json());

  // A transaction: all the checks and the insert happen together
  const enrollment = await prisma.$transaction(async (tx) => {
    const student = await tx.student.findUnique({ where: { id: studentId } });
    if (!student) throw new ApiError(404, "STUDENT_NOT_FOUND", "Student not found");

    const course = await tx.course.findUnique({
      where: { id: courseId },
      include: { _count: { select: { enrollments: true } } },
    });
    if (!course) throw new ApiError(404, "COURSE_NOT_FOUND", "Course not found");
    if (course.status !== "ACTIVE") {
      throw new ApiError(400, "COURSE_ARCHIVED", "You can't enroll students in an archived course");
    }

    const existing = await tx.enrollment.findUnique({
      where: { studentId_courseId: { studentId, courseId } },
    });
    if (existing) throw new ApiError(409, "ALREADY_ENROLLED", "This student is already enrolled in this course");

    if (course._count.enrollments >= course.capacity) {
      throw new ApiError(409, "COURSE_FULL", "This course is full");
    }

    return tx.enrollment.create({
      data: { studentId, courseId },
      include: { course: { select: { id: true, code: true, title: true } } },
    });
  });

  return NextResponse.json({ data: enrollment }, { status: 201 });
});