import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ApiError, withErrorHandling } from "@/lib/http";
import { requireRole } from "@/lib/auth/session";
import { updateMyProfileSchema } from "@/lib/validation/me";

// The student is ALWAYS taken from the token (auth.sub), never from the URL or body,
// so one student can never read or change another student's data.

// GET /api/me/profile
export const GET = withErrorHandling(async (req) => {
  const auth = await requireRole(req, "STUDENT");

  const student = await prisma.student.findUnique({
    where: { userId: auth.sub },
    include: { user: { select: { email: true } } },
  });
  if (!student) throw new ApiError(404, "NOT_FOUND", "Student profile not found");

  const { user, ...rest } = student;
  return NextResponse.json({ data: { ...rest, email: user.email } });
});

// PATCH /api/me/profile
export const PATCH = withErrorHandling(async (req) => {
  const auth = await requireRole(req, "STUDENT");
  const input = updateMyProfileSchema.parse(await req.json());

  const student = await prisma.student.update({
    where: { userId: auth.sub },
    data: input,
    include: { user: { select: { email: true } } },
  });

  const { user, ...rest } = student;
  return NextResponse.json({ data: { ...rest, email: user.email } });
});
