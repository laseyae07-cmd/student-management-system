import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withErrorHandling } from "@/lib/http";
import { REFRESH_COOKIE, clearAuthCookies } from "@/lib/auth/cookies";
import { hashToken } from "@/lib/auth/tokens";

export const POST = withErrorHandling(async (req) => {
  const token = req.cookies.get(REFRESH_COOKIE)?.value;

  // Revoke the refresh token so it can never be used again
  if (token) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  const res = NextResponse.json({ message: "Logged out" });
  clearAuthCookies(res);
  return res;
});