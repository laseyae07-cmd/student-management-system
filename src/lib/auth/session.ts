import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/http";
import { ACCESS_COOKIE } from "./cookies";
import {
  REFRESH_TOKEN_TTL_SECONDS,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  type Role,
  type SessionUser,
} from "./tokens";

// Create a new access + refresh token pair and remember the refresh token (hashed) in the database
export async function issueTokens(user: SessionUser) {
  const accessToken = await signAccessToken(user);
  const refreshToken = await signRefreshToken(user);

  await prisma.refreshToken.create({
    data: {
      userId: user.sub,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000),
    },
  });

  return { accessToken, refreshToken };
}

// Read the access token from "Authorization: Bearer ..." or from the cookie
export async function getAuthUser(req: NextRequest) {
  const header = req.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  return verifyAccessToken(token);
}

// Use at the top of any route that needs a logged-in user
export async function requireUser(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) throw new ApiError(401, "UNAUTHORIZED", "Please log in");
  return user;
}

// Use at the top of any route that needs a specific role
export async function requireRole(req: NextRequest, role: Role) {
  const user = await requireUser(req);
  if (user.role !== role) throw new ApiError(403, "FORBIDDEN", "You don't have permission to do this");
  return user;
}