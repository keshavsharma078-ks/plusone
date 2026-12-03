import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { FEE } from "@/lib/types";

const err = (error: string, status: number) => NextResponse.json({ error }, { status });

// POST /api/events/:id/join  { method?: "upi" | "card" }
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s) return err("Log in first.", 401);
  const id = Number(params.id);
  const b = await req.json().catch(() => ({}));

  const r = await pool.query(
    `SELECT price, capacity, (SELECT count(*) FROM bookings WHERE event_id = $1)::int AS going FROM events WHERE id = $1`,
    [id]
  );
  const e = r.rows[0];
  if (!e) return err("Event not found.", 404);
  if (e.going >= e.capacity) return err("This night is full.", 409);

  // DEMO PAYMENT: a real build must create an order with Razorpay/Stripe here and only
  // insert the booking after the gateway confirms payment (webhook or signature check).
  if (e.price > 0 && !["upi", "card"].includes(b.method)) return err("Payment required.", 402);

  const amount = e.price > 0 ? e.price + FEE : 0;
  const ticket = "PO-" + randomBytes(3).toString("hex").toUpperCase();
  const ins = await pool.query(
    `INSERT INTO bookings (event_id, user_id, amount, ticket) VALUES ($1,$2,$3,$4)
     ON CONFLICT (event_id, user_id) DO NOTHING RETURNING ticket`,
    [id, s.id, amount, ticket]
  );
  if (!ins.rowCount) return err("You already have a spot.", 409);
  return NextResponse.json({ ticket, amount });
}

// DELETE /api/events/:id/join  (cancel my spot)
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s) return err("Log in first.", 401);
  await pool.query("DELETE FROM bookings WHERE event_id = $1 AND user_id = $2", [Number(params.id), s.id]);
  return NextResponse.json({ ok: true });
}
