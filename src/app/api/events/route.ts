import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { DAYS, TIMES, VIBE_KEYS } from "@/lib/types";

const err = (error: string, status = 400) => NextResponse.json({ error }, { status });

// GET /api/events?q=delhi&vibe=chess&free=1
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const s = await getSession();
  const params: unknown[] = [s?.id ?? 0];
  let where = "WHERE true";

  const q = (sp.get("q") ?? "").trim().toLowerCase();
  if (q) {
    params.push(`%${q}%`);
    where += ` AND (lower(e.city) LIKE $${params.length} OR lower(e.title) LIKE $${params.length})`;
  }
  const vibe = sp.get("vibe");
  if (vibe && vibe !== "all" && (VIBE_KEYS as string[]).includes(vibe)) {
    params.push(vibe);
    where += ` AND e.vibe = $${params.length}`;
  }
  if (sp.get("free") === "1") where += ` AND e.alcohol = 'Alcohol-free'`;

  const { rows } = await pool.query(
    `SELECT e.id, e.title, e.vibe, e.city, e.day, e.time, e.place, e.capacity, e.price, e.alcohol,
            e.host_name AS "hostName",
            (SELECT count(*) FROM bookings b WHERE b.event_id = e.id)::int AS going,
            EXISTS (SELECT 1 FROM bookings b WHERE b.event_id = e.id AND b.user_id = $1) AS joined
     FROM events e ${where} ORDER BY e.created_at DESC LIMIT 60`,
    params
  );
  return NextResponse.json({ events: rows });
}

// POST /api/events  (logged-in hosts)
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return err("Log in to host a night.", 401);
  const b = await req.json().catch(() => ({}));

  const title = String(b.title ?? "").trim().slice(0, 50);
  const city = String(b.city ?? "").trim().slice(0, 30);
  const vibe = String(b.vibe ?? "");
  const day = String(b.day ?? "");
  const time = String(b.time ?? "");
  const price = Math.round(Number(b.price));
  const capacity = Math.round(Number(b.capacity));

  if (!title || !city) return err("Add a title and a city.");
  if (!(VIBE_KEYS as string[]).includes(vibe)) return err("Pick a vibe.");
  if (!DAYS.includes(day) || !TIMES.includes(time)) return err("Pick a day and time.");
  if (!(price >= 0 && price <= 100000) || !(capacity >= 2 && capacity <= 200)) return err("Check the price and guest count.");

  const r = await pool.query(
    `INSERT INTO events (host_id, host_name, title, vibe, city, day, time, capacity, price, alcohol)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [s.id, s.name, title, vibe, city, day, time, capacity, price, b.alcoholFree ? "Alcohol-free" : "BYOB"]
  );
  return NextResponse.json({ id: r.rows[0].id }, { status: 201 });
}
