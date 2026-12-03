"use client";
import { useCallback, useEffect, useState } from "react";
import CityInput from "./CityInput";
import HostSection from "./HostSection";
import { AuthModal, EventModal, User } from "./Modals";
import { EventDTO, VIBES, VIBE_KEYS, Vibe, rupees } from "@/lib/types";

type ModalState = null | { kind: "auth"; mode: "in" | "up" } | { kind: "event"; ev: EventDTO };

export default function Explorer() {
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [q, setQ] = useState("");
  const [vibe, setVibe] = useState<"all" | Vibe>("all");
  const [free, setFree] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [after, setAfter] = useState<null | (() => void)>(null);

  const load = useCallback(async () => {
    const p = new URLSearchParams({ vibe });
    if (q.trim()) p.set("q", q.trim());
    if (free) p.set("free", "1");
    const res = await fetch("/api/events?" + p);
    setEvents(res.ok ? (await res.json()).events : []);
  }, [q, vibe, free]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user)).catch(() => {});
  }, []);

  const needAuth = (cb: () => void) => { setAfter(() => cb); setModal({ kind: "auth", mode: "in" }); };

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    load();
  }

  return (
    <>
      <div className="orbs" />
      <div className="mx-auto max-w-6xl px-5">
        <nav className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="font-display text-xl font-extrabold">plus<span className="grad-text">one</span></div>
          <div className="flex flex-wrap items-center gap-2">
            <a href="#host" className="btn btn-o">Host a night</a>
            {user ? (
              <>
                <span>Hi, {user.name}</span>
                <button className="btn btn-o" onClick={logout}>Log out</button>
              </>
            ) : (
              <>
                <button className="btn btn-o" onClick={() => setModal({ kind: "auth", mode: "in" })}>Log in</button>
                <button className="btn btn-g" onClick={() => setModal({ kind: "auth", mode: "up" })}>Sign up</button>
              </>
            )}
          </div>
        </nav>

        <header className="py-8 text-center">
          <span className="inline-block rounded-full border border-bd bg-glass px-4 py-1 text-sm font-semibold backdrop-blur">🪩 House parties and clubs, in real homes</span>
          <h1 className="mx-auto my-5 max-w-3xl font-display text-4xl font-extrabold leading-tight md:text-6xl">Find the party <span className="grad-text">behind the door</span></h1>
          <p className="mx-auto mb-7 max-w-xl text-lg text-mut">Rooftop discos, chess nights, wine clubs and supper tables. Search your city and grab a spot.</p>
          <div className="mx-auto max-w-md rounded-3xl border border-bd bg-glass p-2 text-left backdrop-blur">
            <label className="block px-4 pt-2 text-xs font-semibold text-mut">Where</label>
            <div className="px-2 pb-2"><CityInput value={q} onChange={setQ} placeholder="Search a city or a club" className="inp !border-0 !bg-transparent !text-ink" /></div>
          </div>
        </header>

        <div className="flex gap-2.5 overflow-x-auto py-3">
          {(["all", ...VIBE_KEYS] as const).map((k) => (
            <button key={k} className="chip" aria-pressed={vibe === k} onClick={() => setVibe(k)}>
              {k === "all" ? "✨ All" : `${VIBES[k].emoji} ${VIBES[k].label}`}
            </button>
          ))}
        </div>

        <div className="my-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold">{q.trim() ? `Nights near “${q.trim()}”` : "Trending this week"}</h2>
            <p className="text-mut">{events.length} {events.length === 1 ? "night" : "nights"}</p>
          </div>
          <label className="flex cursor-pointer items-center gap-2 font-semibold">
            <input type="checkbox" className="h-5 w-5 accent-pink-500" checked={free} onChange={(e) => setFree(e.target.checked)} /> Alcohol-free only
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.length === 0 && <div className="col-span-full rounded-3xl border border-dashed border-bd p-8 text-center text-mut">Nothing here yet. Try another city, or host the first one.</div>}
          {events.map((e) => {
            const v = VIBES[e.vibe];
            const open = () => setModal({ kind: "event", ev: e });
            return (
              <article key={e.id} role="button" tabIndex={0} onClick={open} onKeyDown={(k) => k.key === "Enter" && open()}
                className="cursor-pointer overflow-hidden rounded-3xl border border-bd bg-glass backdrop-blur transition hover:-translate-y-1.5 hover:shadow-2xl">
                <div className="relative grid h-36 place-items-center text-6xl" style={{ background: v.color }}>
                  {v.emoji}
                  <span className="badge right-3">{rupees(e.price)}</span>
                </div>
                <div className="grid gap-1 p-4">
                  <h3 className="font-display text-base font-semibold">{e.title}</h3>
                  <p className="text-sm text-mut">{e.day} · {e.time} · {e.city}</p>
                  <p className="text-sm text-mut">Hosted by {e.hostName} · {e.joined ? "You’re in ✓" : `${Math.max(e.capacity - e.going, 0)} spots left`}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1"><span className="tag">{v.label}</span><span className="tag">{e.alcohol}</span></div>
                </div>
              </article>
            );
          })}
        </div>

        <HostSection user={user} onNeedAuth={needAuth} onCreated={() => { setQ(""); setVibe("all"); load(); }} />
        <footer className="pb-14 text-sm text-mut">plusone is a concept build. Payments are a demo. Check local laws and drink responsibly, or don’t drink at all.</footer>
      </div>

      {modal?.kind === "auth" && (
        <AuthModal
          mode={modal.mode}
          onMode={(mode) => setModal({ kind: "auth", mode })}
          onClose={() => { setModal(null); setAfter(null); }}
          onDone={(u) => { setUser(u); setModal(null); load(); after?.(); setAfter(null); }}
        />
      )}
      {modal?.kind === "event" && (
        <EventModal ev={modal.ev} user={user} onClose={() => setModal(null)} onChanged={load}
          onNeedAuth={(cb) => needAuth(() => { cb(); setModal({ kind: "event", ev: modal.ev }); })} />
      )}
    </>
  );
}
