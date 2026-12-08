import { SignJWT, jwtVerify } from "jose";
import { createHash, randomUUID } from "node:crypto";

export type Role = "ADMIN" | "STUDENT";
export type SessionUser = { sub: string; role: Role }; // sub = the user's id

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

type SecretName = "JWT_ACCESS_SECRET" | "JWT_REFRESH_SECRET";

function getSecret(name: SecretName) {
  const value = process.env[name];
  if (!value || value.length < 32) {
    throw new Error(`${name} is missing or shorter than 32 characters`);
  }
  return new TextEncoder().encode(value);
}

function sign(user: SessionUser, name: SecretName, ttlSeconds: number) {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.sub)
    .setJti(randomUUID()) // makes every token unique
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + ttlSeconds)
    .sign(getSecret(name));
}

async function verify(token: string, name: SecretName): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(name), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string") return null;
    if (payload.role !== "ADMIN" && payload.role !== "STUDENT") return null;
    return { sub: payload.sub, role: payload.role };
  } catch {
    return null; // expired, tampered with, or signed with a different secret
  }
}

export const signAccessToken = (user: SessionUser) => sign(user, "JWT_ACCESS_SECRET", ACCESS_TOKEN_TTL_SECONDS);
export const signRefreshToken = (user: SessionUser) => sign(user, "JWT_REFRESH_SECRET", REFRESH_TOKEN_TTL_SECONDS);
export const verifyAccessToken = (token: string) => verify(token, "JWT_ACCESS_SECRET");
export const verifyRefreshToken = (token: string) => verify(token, "JWT_REFRESH_SECRET");

// We store only a hash of each refresh token, so a database leak doesn't leak usable tokens
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}