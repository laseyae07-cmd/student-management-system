import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ApiError, withErrorHandling } from "@/lib/http";
import { requireUser } from "@/lib/auth/session";

export const GET = withErrorHandling(async (req) => {
  const auth = await requireUser(req);

  const user = await prisma.user.findUnique({
    where: { id: auth.sub },
    select: {
      id: true,
      email: true,
      role: true,
      student: { select: { id: true, studentNo: true, firstName: true, lastName: true } },
    },
  });
  if (!user) throw new ApiError(401, "UNAUTHORIZED", "Please log in");

  return NextResponse.json({ user });
});