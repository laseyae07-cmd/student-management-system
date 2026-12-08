import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";

// GET /api/admin/stats - numbers for the dashboard
export const GET = withErrorHandling(async (req) => {
  await requireRole(req, "ADMIN");

  const [totalStudents, activeStudents, totalCourses, activeCourses, totalEnrollments, recentStudents, topCourses] =
    await Promise.all([
      prisma.student.count(),
      prisma.student.count({ where: { status: "ACTIVE" } }),
      prisma.course.count(),
      prisma.course.count({ where: { status: "ACTIVE" } }),
      prisma.enrollment.count(),
      prisma.student.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, studentNo: true, firstName: true, lastName: true, createdAt: true },
      }),
      prisma.course.findMany({
        orderBy: { enrollments: { _count: "desc" } },
        take: 5,
        select: { id: true, code: true, title: true, capacity: true, _count: { select: { enrollments: true } } },
      }),
    ]);

  return NextResponse.json({
    data: {
      totalStudents,
      activeStudents,
      totalCourses,
      activeCourses,
      totalEnrollments,
      recentStudents,
      topCourses: topCourses.map(({ _count, ...course }) => ({ ...course, enrollmentCount: _count.enrollments })),
    },
  });
});