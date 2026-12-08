import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { errorResponse, withErrorHandling } from "@/lib/http";
import { REFRESH_COOKIE, clearAuthCookies, setAuthCookies } from "@/lib/auth/cookies";
import { hashToken, verifyRefreshToken } from "@/lib/auth/tokens";
import { issueTokens } from "@/lib/auth/session";

function sessionExpired() {
  const res = errorResponse(401, "SESSION_EXPIRED", "Your session has expired. Please log in again.");
  clearAuthCookies(res);
  return res;
}

export const POST = withErrorHandling(async (req) => {
  const token = req.cookies.get(REFRESH_COOKIE)?.value;
  if (!token) return sessionExpired();

  // 1. Is the token genuine and not expired?
  const payload = await verifyRefreshToken(token);
  if (!payload) return sessionExpired();

  // 2. Do we have it in the database?
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!stored || stored.expiresAt < new Date()) return sessionExpired();

  // 3. Was it already used? Then it may have been stolen, so log this user out everywhere
  if (stored.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: { userId: stored.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return sessionExpired();
  }

  const user = await prisma.user.findUnique({ where: { id: stored.userId } });
  if (!user) return sessionExpired();

  // 4. Rotation: retire the old refresh token and hand out a brand-new pair
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  const tokens = await issueTokens({ sub: user.id, role: user.role });

  const res = NextResponse.json({ accessToken: tokens.accessToken });
  setAuthCookies(res, tokens);
  return res;
});