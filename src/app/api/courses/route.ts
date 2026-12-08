import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";
import { getQuery, paginationMeta } from "@/lib/query";
import { courseListQuery, createCourseSchema } from "@/lib/validation/course";

// GET /api/courses?search=&status=&page=&pageSize=
export const GET = withErrorHandling(async (req) => {
  await requireRole(req, "ADMIN");
  const { search, status, page, pageSize } = courseListQuery.parse(getQuery(req));

  const where: Prisma.CourseWhereInput = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { code: { contains: search, mode: "insensitive" } },
            { title: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [total, courses] = await prisma.$transaction([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      orderBy: { code: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { _count: { select: { enrollments: true } } },
    }),
  ]);

  return NextResponse.json({
    data: courses.map(({ _count, ...course }) => ({ ...course, enrollmentCount: _count.enrollments })),
    meta: paginationMeta(page, pageSize, total),
  });
});

// POST /api/courses
export const POST = withErrorHandling(async (req) => {
  await requireRole(req, "ADMIN");
  const input = createCourseSchema.parse(await req.json());

  // A duplicate course code makes Prisma throw P2002, which our error handler turns into 409
  const course = await prisma.course.create({ data: input });
  return NextResponse.json({ data: course }, { status: 201 });
});