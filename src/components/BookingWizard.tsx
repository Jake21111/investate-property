"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import type { Service } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { formatPrice, formatDuration } from "@/lib/time";

interface SlotOption {
  min: number;
  label: string;
}

const CATEGORY_ICON: Record<string, string> = { barber: "✂", tattoo: "🖋", piercing: "💎" };

function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Malta" }).format(new Date());
}
function addDaysIso(days: number): string {
  const base = new Date();
  base.setDate(base.getDate() + days);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Malta" }).format(base);
}
function prettyDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

const steps = ["Service", "Date & time", "Your details", "Confirmed"];

export default function BookingWizard({
  services,
  maxAdvanceDays,
}: {
  services: Service[];
  maxAdvanceDays: number;
}) {
  const [step, setStep] = useState(0);
  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState<string>("");
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [slotMin, setSlotMin] = useState<number | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState<string>("");

  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "", consent: false });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    reference: string;
    service: string;
    date: string;
    time: string;
  } | null>(null);

  const minDate = todayIso();
  const maxDate = addDaysIso(maxAdvanceDays);

  const grouped = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        ...c,
        items: services.filter((s) => s.category === c.key),
      })).filter((g) => g.items.length > 0),
    [services]
  );

  // Quick-pick the next several open-ish days as chips.
  const dayChips = useMemo(() => Array.from({ length: 8 }, (_, i) => addDaysIso(i)), []);

  useEffect(() => {
    if (!service || !date) {
      setSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    setSlotError("");
    setSlotMin(null);
    fetch(`/api/availability?serviceId=${service.id}&date=${date}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.error) {
          setSlots([]);
          setSlotError(data.error);
          return;
        }
        setSlots(data.slots || []);
        if (data.closed) setSlotError("We're closed on this date — please choose another day.");
        else if ((data.slots || []).length === 0)
          setSlotError("Fully booked on this date. Try another day.");
      })
      .catch(() => !cancelled && setSlotError("Couldn't load availability. Please retry."))
      .finally(() => !cancelled && setLoadingSlots(false));
    return () => {
      cancelled = true;
    };
  }, [service, date]);

  const pickService = (s: Service) => {
    setService(s);
    setSlotMin(null);
    setStep(1);
  };

  const submit = async () => {
    if (!service || !date || slotMin === null) return;
    setFormError("");
    if (form.name.trim().length < 2) return setFormError("Please enter your name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return setFormError("Please enter a valid email.");
    if (form.phone.trim().length < 6) return setFormError("Please enter a valid phone number.");
    if (!form.consent) return setFormError("Please accept the booking terms to continue.");

    setSubmitting(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          date,
          startMin: slotMin,
          customerName: form.name,
          email: form.email,
          phone: form.phone,
          notes: form.notes,
          consent: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Something went wrong. Please try again.");
        // A 409 means the slot was taken — send them back to re-pick.
        if (res.status === 409) {
          setStep(1);
          setSlotMin(null);
          if (service && date) {
            // refresh slots
            const r = await fetch(`/api/availability?serviceId=${service.id}&date=${date}`);
            const d = await r.json();
            setSlots(d.slots || []);
          }
        }
        return;
      }
      setConfirmation(data);
      setStep(3);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress */}
      <ol className="mb-10 flex items-center justify-center gap-2 sm:gap-4">
        {steps.map((label, i) => {
          const active = i === step;
          const done = i < step;
          return (
            <li key={label} className="flex items-center gap-2 sm:gap-4">
              <div className="flex flex-col items-center">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border font-sans text-sm font-semibold transition ${
                    active
                      ? "border-gold bg-gold text-graphite shadow-gold"
                      : done
                        ? "border-maroon bg-maroon text-bone"
                        : "border-graphite/20 bg-white/70 text-ash"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className={`mt-1.5 hidden text-xs sm:block ${active ? "text-graphite" : "text-ash"}`}>
                  {label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <span className={`h-px w-6 sm:w-12 ${done ? "bg-maroon" : "bg-graphite/15"}`} />
              )}
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait">
        {/* STEP 0 — service */}
        {step === 0 && (
          <Step key="s0">
            <StepHead title="What can we do for you?" sub="Pick a service — each one is timed precisely so your slot is reserved just for you." />
            <div className="space-y-8">
              {grouped.map((g) => (
                <div key={g.key}>
                  <h3 className="mb-3 flex items-center gap-2 font-display text-xl text-graphite">
                    <span className="text-gold-deep">{CATEGORY_ICON[g.key]}</span> {g.label}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {g.items.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => pickService(s)}
                        className="group flex flex-col rounded-xl border border-graphite/12 bg-white/70 p-4 text-left transition hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-gold"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-body text-lg font-600 text-graphite">{s.name}</span>
                          <span className="font-display text-lg text-gold-deep">{formatPrice(s.price_cents)}</span>
                        </div>
                        <span className="mt-1 font-sans text-xs text-ash">{formatDuration(s.duration_min)}</span>
                        {s.description && (
                          <span className="mt-2 font-body text-base leading-snug text-graphite/65">{s.description}</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {grouped.length === 0 && (
                <p className="text-center font-body text-lg text-graphite/60">
                  Services are being updated. Please check back shortly or call us.
                </p>
              )}
            </div>
          </Step>
        )}

        {/* STEP 1 — date & time */}
        {step === 1 && service && (
          <Step key="s1">
            <StepHead
              title="Choose a date & time"
              sub={`${service.name} · ${formatDuration(service.duration_min)} · ${formatPrice(service.price_cents)}`}
            />

            <div className="mb-5 flex flex-wrap gap-2">
              {dayChips.map((iso) => (
                <button
                  key={iso}
                  onClick={() => setDate(iso)}
                  className={`rounded-full border px-4 py-2 font-sans text-sm transition ${
                    date === iso
                      ? "border-gold bg-gold/20 text-gold-deep"
                      : "border-graphite/15 bg-white/70 text-graphite/80 hover:border-gold/50"
                  }`}
                >
                  {prettyDate(iso)}
                </button>
              ))}
            </div>

            <label className="label">Or pick any date</label>
            <input
              type="date"
              className="field mb-6"
              value={date}
              min={minDate}
              max={maxDate}
              onChange={(e) => setDate(e.target.value)}
            />

            {date && (
              <div>
                <label className="label">Available times</label>
                {loadingSlots ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="h-11 animate-pulse rounded-lg bg-parchment" />
                    ))}
                  </div>
                ) : slotError ? (
                  <p className="rounded-lg border border-maroon/20 bg-maroon/5 px-4 py-3 font-sans text-sm text-maroon">
                    {slotError}
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {slots.map((s) => (
                      <button
                        key={s.min}
                        onClick={() => setSlotMin(s.min)}
                        className={`rounded-lg border px-2 py-2.5 font-sans text-sm font-medium transition ${
                          slotMin === s.min
                            ? "border-gold bg-gold text-graphite shadow-gold"
                            : "border-graphite/15 bg-white/70 text-graphite/85 hover:border-gold/60"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between">
              <button className="btn-ghost" onClick={() => setStep(0)}>← Service</button>
              <button
                className="btn-gold"
                disabled={slotMin === null}
                onClick={() => setStep(2)}
              >
                Continue
              </button>
            </div>
          </Step>
        )}

        {/* STEP 2 — details */}
        {step === 2 && service && (
          <Step key="s2">
            <StepHead title="Almost there" sub="Just a few details so we can confirm your appointment." />

            <div className="mb-6 rounded-xl border border-gold/20 bg-parchment/60 p-4 font-sans text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-graphite">{service.name}</span>
                <span className="text-gold-deep">{formatPrice(service.price_cents)}</span>
              </div>
              <p className="mt-1 text-graphite/70">
                {prettyDate(date)} · {slots.find((s) => s.min === slotMin)?.label} · {formatDuration(service.duration_min)}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" className="field" autoComplete="name"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone</label>
                <input id="phone" className="field" autoComplete="tel" inputMode="tel"
                  value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="email">Email</label>
                <input id="email" className="field" autoComplete="email" inputMode="email"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="notes">Anything we should know? <span className="text-ash/70">(optional)</span></label>
                <textarea id="notes" rows={3} className="field resize-none"
                  placeholder="Reference photos, style ideas, allergies…"
                  value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>

            <label className="mt-4 flex items-start gap-3 font-sans text-sm text-graphite/80">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#6E2233]"
                checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
              <span>
                I agree to the{" "}
                <Link href="/terms" target="_blank" className="font-semibold text-gold-deep underline underline-offset-2">booking terms</Link>{" "}
                and to {`Mr. Dapper`} storing my details to manage this appointment, per the{" "}
                <Link href="/privacy" target="_blank" className="font-semibold text-gold-deep underline underline-offset-2">Privacy Policy</Link>.
              </span>
            </label>

            {formError && (
              <p className="mt-4 rounded-lg border border-maroon/25 bg-maroon/5 px-4 py-3 font-sans text-sm text-maroon">
                {formError}
              </p>
            )}

            <div className="mt-8 flex items-center justify-between">
              <button className="btn-ghost" onClick={() => setStep(1)}>← Time</button>
              <button className="btn-primary" disabled={submitting} onClick={submit}>
                {submitting ? "Confirming…" : "Confirm booking"}
              </button>
            </div>
          </Step>
        )}

        {/* STEP 3 — confirmed */}
        {step === 3 && confirmation && (
          <Step key="s3">
            <div className="text-center">
              <motion.div
                className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-gold-soft to-gold text-3xl text-graphite shadow-gold"
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 180, damping: 12 }}
              >
                ✓
              </motion.div>
              <h2 className="font-display text-3xl text-graphite">You&apos;re booked in</h2>
              <p className="mt-2 font-body text-lg text-graphite/70">
                A confirmation has been reserved under your reference below. Please keep it safe.
              </p>

              <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-gold/25 bg-white/70 p-6 text-left shadow-premium">
                <Row label="Reference" value={confirmation.reference} mono />
                <Row label="Service" value={confirmation.service} />
                <Row label="Date" value={prettyDate(confirmation.date)} />
                <Row label="Time" value={confirmation.time} />
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/" className="btn-ghost">Back to home</Link>
                <button
                  className="btn-gold"
                  onClick={() => {
                    setStep(0);
                    setService(null);
                    setDate("");
                    setSlots([]);
                    setSlotMin(null);
                    setForm({ name: "", email: "", phone: "", notes: "", consent: false });
                    setConfirmation(null);
                  }}
                >
                  Book another
                </button>
              </div>
            </div>
          </Step>
        )}
      </AnimatePresence>
    </div>
  );
}

function Step({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="card"
    >
      {children}
    </motion.div>
  );
}

function StepHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-7">
      <h2 className="font-display text-2xl text-graphite sm:text-3xl">{title}</h2>
      <p className="mt-1.5 font-body text-lg text-graphite/65">{sub}</p>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-gold/10 py-2 last:border-0">
      <span className="font-sans text-xs uppercase tracking-wider text-ash">{label}</span>
      <span className={`font-${mono ? "sans" : "body"} text-base font-600 text-graphite ${mono ? "tracking-widest" : ""}`}>
        {value}
      </span>
    </div>
  );
}
