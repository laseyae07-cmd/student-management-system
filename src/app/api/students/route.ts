import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError, withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { getQuery, paginationMeta } from "@/lib/query";
import { nextStudentNo } from "@/lib/students";
import { createStudentSchema, studentListQuery } from "@/lib/validation/student";

// GET /api/students?search=&status=&courseId=&sortBy=&order=&page=&pageSize=
export const GET = withErrorHandling(async (req) => {
  await requireRole(req, "ADMIN");
  const { search, status, courseId, sortBy, order, page, pageSize } = studentListQuery.parse(getQuery(req));

  const where: Prisma.StudentWhereInput = {
    ...(status ? { status } : {}),
    ...(courseId ? { enrollments: { some: { courseId } } } : {}),
    ...(search
      ? {
          OR: [
            { firstName: { contains: search, mode: "insensitive" } },
            { lastName: { contains: search, mode: "insensitive" } },
            { studentNo: { contains: search, mode: "insensitive" } },
            { user: { email: { contains: search, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [total, students] = await prisma.$transaction([
    prisma.student.count({ where }),
    prisma.student.findMany({
      where,
      orderBy: { [sortBy]: order },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        user: { select: { email: true } },
        _count: { select: { enrollments: true } },
      },
    }),
  ]);

  return NextResponse.json({
    data: students.map(({ user, _count, ...student }) => ({
      ...student,
      email: user.email,
      enrollmentCount: _count.enrollments,
    })),
    meta: paginationMeta(page, pageSize, total),
  });
});

// POST /api/students - creates the login (User) and the Student profile together
export const POST = withErrorHandling(async (req) => {
  await requireRole(req, "ADMIN");
  const { email, password, ...profile } = createStudentSchema.parse(await req.json());

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "EMAIL_TAKEN", "A user with this email already exists");

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      role: "STUDENT",
      student: { create: { ...profile, studentNo: await nextStudentNo() } },
    },
    include: { student: true },
  });

  return NextResponse.json({ data: { ...user.student, email: user.email } }, { status: 201 });
});