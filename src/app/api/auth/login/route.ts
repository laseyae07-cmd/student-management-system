import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ApiError, withErrorHandling } from "@/lib/http";
import { loginSchema } from "@/lib/validation/auth";
import { verifyPassword } from "@/lib/auth/password";
import { issueTokens } from "@/lib/auth/session";
import { setAuthCookies } from "@/lib/auth/cookies";

export const POST = withErrorHandling(async (req) => {
  const { email, password } = loginSchema.parse(await req.json());

  const user = await prisma.user.findUnique({ where: { email } });
  const passwordOk = user ? await verifyPassword(password, user.passwordHash) : false;

  // Same message for "no such user" and "wrong password", so attackers can't find valid emails
  if (!user || !passwordOk) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const tokens = await issueTokens({ sub: user.id, role: user.role });

  const res = NextResponse.json({
    accessToken: tokens.accessToken,
    user: { id: user.id, email: user.email, role: user.role },
  });
  setAuthCookies(res, tokens);
  return res;
});