import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";

// DELETE /api/enrollments/:id - removes a student from a course (404 if it doesn't exist)
export const DELETE = withErrorHandling(async (req, { params }) => {
  await requireRole(req, "ADMIN");
  const { id } = await params;

  await prisma.enrollment.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
});