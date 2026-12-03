import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export interface Session {
  id: number;
  name: string;
}

const key = () => new TextEncoder().encode(process.env.JWT_SECRET ?? "dev-only-secret-change-me");
const COOKIE = "po_session";

export async function setSession(s: Session) {
  const token = await new SignJWT({ id: s.id, name: s.name })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(key());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession(): Promise<Session | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return { id: Number(payload.id), name: String(payload.name) };
  } catch {
    return null;
  }
}

export const clearSession = () => cookies().delete(COOKIE);
