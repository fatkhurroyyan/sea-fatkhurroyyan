import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "seapedia_super_secret_key_1234567890_abc"
);

export function hashPassword(password: string): string {
  return crypto
    .pbkdf2Sync(password, "seapedia_salt", 1000, 64, "sha512")
    .toString("hex");
}

export function comparePassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export async function createSessionToken(payload: {
  userId: number;
  username: string;
  roles: string[];
}) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(SECRET);
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as { userId: number; username: string; roles: string[] };
  } catch (e) {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const activeRole = cookieStore.get("active_role")?.value || null;

  return {
    ...payload,
    activeRole,
  };
}
