import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ApiError, withErrorHandling } from "@/lib/http";
import { requireUser } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { REFRESH_COOKIE } from "@/lib/auth/cookies";
import { hashToken } from "@/lib/auth/tokens";
import { changePasswordSchema } from "@/lib/validation/me";

// POST /api/me/password  { currentPassword, newPassword }
export const POST = withErrorHandling(async (req) => {
  const auth = await requireUser(req);
  const { currentPassword, newPassword } = changePasswordSchema.parse(await req.json());

  const user = await prisma.user.findUnique({ where: { id: auth.sub } });
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new ApiError(400, "WRONG_PASSWORD", "Your current password is incorrect", {
      currentPassword: ["Your current password is incorrect"],
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(newPassword) },
  });

  // Log out every OTHER device, but keep this browser logged in
  const currentToken = req.cookies.get(REFRESH_COOKIE)?.value;
  await prisma.refreshToken.updateMany({
    where: {
      userId: user.id,
      revokedAt: null,
      ...(currentToken ? { NOT: { tokenHash: hashToken(currentToken) } } : {}),
    },
    data: { revokedAt: new Date() },
  });

  return NextResponse.json({ message: "Password changed" });
});
