import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";
import { clearSession, getSession, setSession } from "@/lib/auth";

const err = (error: string, status: number) => NextResponse.json({ error }, { status });

// GET /api/auth/me
export async function GET(_: Request, { params }: { params: { action: string } }) {
  if (params.action !== "me") return err("Not found", 404);
  return NextResponse.json({ user: await getSession() });
}

// POST /api/auth/signup | login | logout
export async function POST(req: Request, { params }: { params: { action: string } }) {
  const action = params.action;
  if (action === "logout") {
    clearSession();
    return NextResponse.json({ ok: true });
  }
  if (action !== "signup" && action !== "login") return err("Not found", 404);

  const b = await req.json().catch(() => ({}));
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
    return err("Enter a valid email and a password with 6+ characters.", 400);
  }

  if (action === "signup") {
    const name = String(b.name ?? "").trim().slice(0, 30);
    if (!name) return err("Please enter your name.", 400);
    const hash = await bcrypt.hash(password, 10);
    try {
      const r = await pool.query("INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name", [name, email, hash]);
      await setSession(r.rows[0]);
      return NextResponse.json({ user: r.rows[0] });
    } catch (e) {
      if ((e as { code?: string }).code === "23505") return err("That email is already registered.", 409);
      throw e;
    }
  }

  const r = await pool.query("SELECT id, name, password_hash FROM users WHERE email = $1", [email]);
  const u = r.rows[0];
  if (!u || !(await bcrypt.compare(password, u.password_hash))) return err("Wrong email or password.", 401);
  await setSession({ id: u.id, name: u.name });
  return NextResponse.json({ user: { id: u.id, name: u.name } });
}
