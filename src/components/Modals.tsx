"use client";
import { FormEvent, ReactNode, useEffect, useState } from "react";
import { EventDTO, FEE, VIBES, rupees } from "@/lib/types";

export interface User { id: number; name: string }

export function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" className="relative grid max-h-[92vh] w-full max-w-md gap-4 overflow-auto rounded-3xl border border-bd bg-bg p-6 shadow-2xl">
        <button aria-label="Close" onClick={onClose} className="absolute right-4 top-3 text-xl">✕</button>
        {children}
      </div>
    </div>
  );
}

export function AuthModal({ mode, onMode, onClose, onDone }: { mode: "in" | "up"; onMode: (m: "in" | "up") => void; onClose: () => void; onDone: (u: User) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const up = mode === "up";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(`/api/auth/${up ? "signup" : "login"}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Something went wrong.");
    onDone(data.user);
  }

  return (
    <Modal onClose={onClose}>
      <h2 className="font-display text-2xl font-extrabold">{up ? "Join plusone" : "Welcome back"}</h2>
      <div className="flex gap-2">
        <button className="chip" aria-pressed={!up} onClick={() => onMode("in")}>Log in</button>
        <button className="chip" aria-pressed={up} onClick={() => onMode("up")}>Sign up</button>
      </div>
      <form onSubmit={submit} className="grid gap-3">
        {up && <label className="lbl">Name<input name="name" className="inp" required maxLength={30} autoComplete="name" /></label>}
        <label className="lbl">Email<input name="email" type="email" className="inp" required autoComplete="email" /></label>
        <label className="lbl">Password<input name="password" type="password" className="inp" required minLength={6} autoComplete={up ? "new-password" : "current-password"} /></label>
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        <button className="btn btn-g" disabled={busy}>{busy ? "Please wait…" : up ? "Create account" : "Log in"}</button>
      </form>
    </Modal>
  );
}

export function EventModal({ ev, user, onClose, onNeedAuth, onChanged }: { ev: EventDTO; user: User | null; onClose: () => void; onNeedAuth: (after: () => void) => void; onChanged: () => void }) {
  const [step, setStep] = useState<"detail" | "pay" | "done">("detail");
  const [method, setMethod] = useState<"upi" | "card">("upi");
  const [joined, setJoined] = useState(ev.joined);
  const [ticket, setTicket] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const v = VIBES[ev.vibe];
  const left = Math.max(ev.capacity - ev.going, 0);

  async function join(m?: "upi" | "card") {
    setBusy(true); setError("");
    const res = await fetch(`/api/events/${ev.id}/join`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ method: m }) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Could not join.");
    setTicket(data.ticket); setJoined(true); setStep("done"); onChanged();
  }
  async function cancel() {
    await fetch(`/api/events/${ev.id}/join`, { method: "DELETE" });
    onChanged(); onClose();
  }
  function request() {
    if (!user) return onNeedAuth(() => {});
    ev.price > 0 ? setStep("pay") : join();
  }

  return (
    <Modal onClose={onClose}>
      {step === "detail" && (
        <>
          <div className="-mx-6 -mt-6 grid h-40 place-items-center rounded-t-3xl text-7xl" style={{ background: v.color }}>{v.emoji}</div>
          <h2 className="font-display text-xl font-extrabold">{ev.title}</h2>
          <p className="text-mut">{ev.day} · {ev.time} · {ev.place}, {ev.city} · Hosted by {ev.hostName} · {left} spots left</p>
          <div className="flex flex-wrap gap-1.5"><span className="tag">{v.label}</span><span className="tag">{ev.alcohol}</span></div>
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          {joined ? (
            <button className="btn btn-o" onClick={cancel}>You’re in ✓ · Cancel my spot</button>
          ) : left <= 0 ? (
            <button className="btn btn-g" disabled>Full</button>
          ) : (
            <button className="btn btn-g" disabled={busy} onClick={request}>{busy ? "Please wait…" : `Join · ${rupees(ev.price)}`}</button>
          )}
        </>
      )}
      {step === "pay" && (
        <>
          <h2 className="font-display text-2xl font-extrabold">Pay to confirm</h2>
          <p className="rounded-2xl border border-dashed border-bd p-3"><b>{ev.title}</b><br />Spot ₹{ev.price} + platform fee ₹{FEE} = ₹{ev.price + FEE}</p>
          <div className="flex gap-2">
            <button className="chip" aria-pressed={method === "upi"} onClick={() => setMethod("upi")}>UPI</button>
            <button className="chip" aria-pressed={method === "card"} onClick={() => setMethod("card")}>Card</button>
          </div>
          {method === "upi" ? (
            <label className="lbl">UPI ID<input className="inp" defaultValue="test@upi" /></label>
          ) : (
            <div className="grid gap-3">
              <label className="lbl">Card number<input className="inp" defaultValue="4242 4242 4242 4242" inputMode="numeric" /></label>
              <div className="grid grid-cols-2 gap-3"><label className="lbl">Expiry<input className="inp" defaultValue="12/30" /></label><label className="lbl">CVV<input className="inp" defaultValue="123" /></label></div>
            </div>
          )}
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <button className="btn btn-g" disabled={busy} onClick={() => join(method)}>{busy ? "Processing…" : `Pay ₹${ev.price + FEE}`}</button>
          <p className="text-sm text-mut">Demo checkout with test details. No real payment is taken. Connect Razorpay or Stripe on the server before going live.</p>
        </>
      )}
      {step === "done" && (
        <>
          <h2 className="font-display text-2xl font-extrabold">You’re in 🎉</h2>
          <p className="text-mut">Show this code at the door.</p>
          <div className="rounded-2xl border border-dashed border-bd p-4 text-center font-display text-2xl font-extrabold tracking-widest">{ticket}</div>
          <button className="btn btn-g" onClick={onClose}>Done</button>
        </>
      )}
    </Modal>
  );
}
