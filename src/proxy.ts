import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/cookies";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/auth/tokens";

// Who is this? Check the access token first, then fall back to the refresh token.
// This only decides which PAGE to show. The real security checks happen in every API route.
async function getSession(req: NextRequest) {
  const access = req.cookies.get(ACCESS_COOKIE)?.value;
  if (access) {
    const user = await verifyAccessToken(access);
    if (user) return user;
  }
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  if (refresh) return verifyRefreshToken(refresh);
  return null;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await getSession(req);
  const home = session?.role === "ADMIN" ? "/admin" : "/student";

  // Already logged in? Skip the login page
  if (pathname === "/login") {
    return session ? NextResponse.redirect(new URL(home, req.url)) : NextResponse.next();
  }

  // Not logged in? Go to the login page, and come back here afterwards
  if (!session) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Wrong area for this role? Send them to their own area
  if (pathname.startsWith("/admin") && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/student", req.url));
  }
  if (pathname.startsWith("/student") && session.role !== "STUDENT") {
    return NextResponse.redirect(new URL("/admin", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/admin/:path*", "/student/:path*"],
};