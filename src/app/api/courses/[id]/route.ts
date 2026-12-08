import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ApiError, withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";
import { updateCourseSchema } from "@/lib/validation/course";

async function findCourseOr404(id: string) {
  const course = await prisma.course.findUnique({
    where: { id },
    include: { _count: { select: { enrollments: true } } },
  });
  if (!course) throw new ApiError(404, "NOT_FOUND", "Course not found");
  return course;
}

// GET /api/courses/:id - one course with its enrolled students
export const GET = withErrorHandling(async (req, { params }) => {
  await requireRole(req, "ADMIN");
  const { id } = await params;

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      enrollments: {
        orderBy: { enrolledAt: "desc" },
        include: { student: { select: { id: true, studentNo: true, firstName: true, lastName: true } } },
      },
    },
  });
  if (!course) throw new ApiError(404, "NOT_FOUND", "Course not found");

  return NextResponse.json({ data: course });
});

// PATCH /api/courses/:id
export const PATCH = withErrorHandling(async (req, { params }) => {
  await requireRole(req, "ADMIN");
  const { id } = await params;
  const input = updateCourseSchema.parse(await req.json());
  const current = await findCourseOr404(id);

  if (input.capacity !== undefined && input.capacity < current._count.enrollments) {
    throw new ApiError(
      400,
      "CAPACITY_TOO_LOW",
      `Capacity can't be lower than the ${current._count.enrollments} students already enrolled`,
    );
  }

  const course = await prisma.course.update({ where: { id }, data: input });
  return NextResponse.json({ data: course });
});

// DELETE /api/courses/:id - only allowed when nobody is enrolled (otherwise archive it)
export const DELETE = withErrorHandling(async (req, { params }) => {
  await requireRole(req, "ADMIN");
  const { id } = await params;
  const current = await findCourseOr404(id);

  if (current._count.enrollments > 0) {
    throw new ApiError(
      409,
      "COURSE_HAS_STUDENTS",
      `This course has ${current._count.enrollments} enrolled students. Remove them first, or archive the course instead.`,
    );
  }

  await prisma.course.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
});