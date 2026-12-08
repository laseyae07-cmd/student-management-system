import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ApiError, withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { updateStudentSchema } from "@/lib/validation/student";

async function findStudentOr404(id: string) {
  const student = await prisma.student.findUnique({ where: { id }, select: { id: true, userId: true } });
  if (!student) throw new ApiError(404, "NOT_FOUND", "Student not found");
  return student;
}

// GET /api/students/:id - one student with their courses
export const GET = withErrorHandling(async (req, { params }) => {
  await requireRole(req, "ADMIN");
  const { id } = await params;

  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      user: { select: { email: true } },
      enrollments: {
        orderBy: { enrolledAt: "desc" },
        include: { course: { select: { id: true, code: true, title: true, credits: true, status: true } } },
      },
    },
  });
  if (!student) throw new ApiError(404, "NOT_FOUND", "Student not found");

  const { user, ...rest } = student;
  return NextResponse.json({ data: { ...rest, email: user.email } });
});

// PATCH /api/students/:id - update any of the fields that were sent
export const PATCH = withErrorHandling(async (req, { params }) => {
  await requireRole(req, "ADMIN");
  const { id } = await params;
  const { email, password, ...profile } = updateStudentSchema.parse(await req.json());
  const current = await findStudentOr404(id);

  if (email) {
    const taken = await prisma.user.findFirst({ where: { email, NOT: { id: current.userId } } });
    if (taken) throw new ApiError(409, "EMAIL_TAKEN", "A user with this email already exists");
  }

  const updated = await prisma.student.update({
    where: { id },
    data: {
      ...profile,
      user:
        email || password
          ? {
              update: {
                ...(email ? { email } : {}),
                ...(password ? { passwordHash: await hashPassword(password) } : {}),
              },
            }
          : undefined,
    },
    include: { user: { select: { email: true } } },
  });

  // A new password logs the student out of every device
  if (password) {
    await prisma.refreshToken.updateMany({
      where: { userId: current.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  const { user, ...rest } = updated;
  return NextResponse.json({ data: { ...rest, email: user.email } });
});

// DELETE /api/students/:id - deleting the User also deletes the Student, enrollments and tokens (cascade)
export const DELETE = withErrorHandling(async (req, { params }) => {
  await requireRole(req, "ADMIN");
  const { id } = await params;
  const current = await findStudentOr404(id);

  await prisma.user.delete({ where: { id: current.userId } });
  return new NextResponse(null, { status: 204 });
});