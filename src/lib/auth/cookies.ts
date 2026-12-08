import type { NextResponse } from "next/server";
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS } from "./tokens";

export const ACCESS_COOKIE = "sms_access";
export const REFRESH_COOKIE = "sms_refresh";

const baseOptions = {
  httpOnly: true, // JavaScript in the browser can't read it, which protects against XSS
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
  sameSite: "lax" as const, // not sent on cross-site form posts, which protects against CSRF
  path: "/",
};

export function setAuthCookies(res: NextResponse, tokens: { accessToken: string; refreshToken: string }) {
  res.cookies.set(ACCESS_COOKIE, tokens.accessToken, { ...baseOptions, maxAge: ACCESS_TOKEN_TTL_SECONDS });
  res.cookies.set(REFRESH_COOKIE, tokens.refreshToken, { ...baseOptions, maxAge: REFRESH_TOKEN_TTL_SECONDS });
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_COOKIE, "", { ...baseOptions, maxAge: 0 });
  res.cookies.set(REFRESH_COOKIE, "", { ...baseOptions, maxAge: 0 });
}