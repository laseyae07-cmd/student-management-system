import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";

// GET /api/me/courses - the logged-in student's own courses
export const GET = withErrorHandling(async (req) => {
  const auth = await requireRole(req, "STUDENT");

  const enrollments = await prisma.enrollment.findMany({
    where: { student: { userId: auth.sub } },
    orderBy: { enrolledAt: "desc" },
    include: {
      course: { select: { id: true, code: true, title: true, description: true, credits: true, status: true } },
    },
  });

  return NextResponse.json({ data: enrollments });
});
