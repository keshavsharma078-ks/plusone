"use client";
import { FormEvent, useState } from "react";
import CityInput from "./CityInput";
import { DAYS, TIMES, VIBES, VIBE_KEYS, Vibe } from "@/lib/types";
import type { User } from "./Modals";

export default function HostSection({ user, onNeedAuth, onCreated }: { user: User | null; onNeedAuth: (after: () => void) => void; onCreated: () => void }) {
  const [guests, setGuests] = useState(12);
  const [price, setPrice] = useState(300);
  const [city, setCity] = useState("");
  const [vibe, setVibe] = useState<Vibe>("party");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function post(form: HTMLFormElement) {
    const f = new FormData(form);
    setBusy(true); setError("");
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: f.get("title"), vibe, city, day: f.get("day"), time: f.get("time"), alcoholFree: f.get("free") === "on", price, capacity: guests }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Could not list your night.");
    form.reset(); setCity(""); onCreated();
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    user ? post(form) : onNeedAuth(() => {});
  }

  return (
    <section id="host" className="grad my-10 grid gap-8 rounded-[34px] p-6 text-white md:grid-cols-2 md:p-12">
      <div>
        <h2 className="font-display text-2xl font-extrabold md:text-3xl">Your living room could be the next hit.</h2>
        <p className="mt-3 max-w-sm">Slide to see what a night could earn after a 20% platform fee (estimate only).</p>
        <p className="my-3 font-display text-4xl font-extrabold">₹{Math.round(guests * price * 0.8).toLocaleString("en-IN")}</p>
        <label className="grid gap-1 font-semibold">Guests: {guests}<input type="range" min={4} max={30} value={guests} onChange={(e) => setGuests(+e.target.value)} className="accent-white" /></label>
        <label className="mt-3 grid gap-1 font-semibold">Price per guest: ₹{price}<input type="range" min={0} max={10000} step={50} value={price} onChange={(e) => setPrice(+e.target.value)} className="accent-white" /></label>
      </div>
      <form onSubmit={submit} className="grid gap-3 text-ink">
        <label className="lbl text-white">Name your night<input name="title" className="inp" required maxLength={50} placeholder="Pasta night for six" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="lbl text-white">Vibe
            <select className="inp" value={vibe} onChange={(e) => setVibe(e.target.value as Vibe)}>
              {VIBE_KEYS.map((k) => <option key={k} value={k}>{VIBES[k].emoji} {VIBES[k].label}</option>)}
            </select>
          </label>
          <div className="lbl text-white">City<CityInput value={city} onChange={setCity} required placeholder="Delhi" /></div>
        </div>
        <div className="lbl text-white">When
          <div className="grid grid-cols-2 gap-3">
            <select name="day" className="inp" defaultValue="Sat" aria-label="Day">{DAYS.map((d) => <option key={d}>{d}</option>)}</select>
            <select name="time" className="inp" defaultValue="8 PM" aria-label="Time">{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
          </div>
        </div>
        <label className="flex items-center gap-2 font-semibold text-white"><input name="free" type="checkbox" className="h-5 w-5" /> Alcohol-free</label>
        {error && <p role="alert" className="text-sm font-semibold text-white">{error}</p>}
        <button className="btn !bg-[#15112e] !text-white" disabled={busy}>{busy ? "Listing…" : "List my night"}</button>
      </form>
    </section>
  );
}
