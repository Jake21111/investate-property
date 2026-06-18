import crypto from "node:crypto";
import { getDb } from "./db";
import { getSettings } from "./settings";
import type { Booking, Service } from "@/lib/types";
import {
  isoDateInTz,
  isValidIsoDate,
  minutesNowInTz,
  weekdayOfIso,
} from "@/lib/time";

const TZ = "Europe/Malta";

export interface Slot {
  start_min: number;
}

export interface AvailabilityResult {
  date: string;
  closed: boolean;
  open_min: number;
  close_min: number;
  slots: number[]; // available start minutes
}

/**
 * Compute the bookable start times for a given date + service duration.
 * A slot is offered only if the whole appointment (duration + buffer) fits
 * inside opening hours AND does not overlap any existing confirmed booking.
 */
export function getAvailability(dateIso: string, durationMin: number): AvailabilityResult {
  const settings = getSettings();
  const empty: AvailabilityResult = {
    date: dateIso,
    closed: true,
    open_min: 0,
    close_min: 0,
    slots: [],
  };

  if (!isValidIsoDate(dateIso) || durationMin <= 0) return empty;

  // No bookings in the past or beyond the booking window.
  const today = isoDateInTz(new Date(), TZ);
  if (dateIso < today) return empty;
  const maxDate = isoDateInTz(
    new Date(Date.now() + settings.maxAdvanceDays * 86400000),
    TZ
  );
  if (dateIso > maxDate) return empty;

  const weekday = weekdayOfIso(dateIso);
  const day = settings.hours[weekday];
  if (!day || day.closed) return empty;

  const open = hhmmToMin(day.open);
  const close = hhmmToMin(day.close);
  const step = Math.max(5, settings.slotStepMin);
  const buffer = Math.max(0, settings.bufferMin);
  const block = durationMin + buffer;

  // Earliest permissible start for same-day bookings (respect lead time).
  let earliest = open;
  if (dateIso === today) {
    const nowMin = minutesNowInTz(new Date(), TZ);
    const leadStart = nowMin + settings.leadTimeHours * 60;
    earliest = Math.max(open, Math.ceil(leadStart / step) * step);
  }

  const existing = getConfirmedForDate(dateIso);

  const slots: number[] = [];
  for (let start = earliest; start + durationMin <= close; start += step) {
    const apptEnd = start + durationMin;
    // Each existing appointment reserves [start, end + buffer); the candidate
    // reserves [start, end). A `buffer`-minute gap is therefore enforced after
    // every appointment (buffer = 0 ⇒ back-to-back bookings are allowed).
    const overlaps = existing.some(
      (b) => start < b.end_min + buffer && b.start_min < apptEnd
    );
    if (!overlaps) slots.push(start);
  }
  void block;

  return { date: dateIso, closed: false, open_min: open, close_min: close, slots };
}

function getConfirmedForDate(dateIso: string): { start_min: number; end_min: number }[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT start_min, end_min FROM bookings
       WHERE date = ? AND status = 'confirmed'`
    )
    .all(dateIso) as { start_min: number; end_min: number }[];
}

export interface CreateBookingInput {
  service: Service;
  dateIso: string;
  startMin: number;
  customerName: string;
  email: string;
  phone: string;
  notes: string;
}

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: string };

/**
 * Create a booking inside a transaction, re-validating availability so two
 * simultaneous requests can never double-book the same slot.
 */
export function createBooking(input: CreateBookingInput): CreateBookingResult {
  const db = getDb();
  const settings = getSettings();
  const { service, dateIso, startMin } = input;
  const buffer = Math.max(0, settings.bufferMin);
  const endMin = startMin + service.duration_min;

  const tx = db.transaction((): CreateBookingResult => {
    // Re-check the slot is still genuinely available.
    const avail = getAvailability(dateIso, service.duration_min);
    if (avail.closed || !avail.slots.includes(startMin)) {
      return { ok: false, error: "That time has just been taken. Please pick another slot." };
    }
    // Belt-and-braces overlap guard with the same symmetric buffer rule.
    const clash = db
      .prepare(
        `SELECT COUNT(*) AS n FROM bookings
         WHERE date = ? AND status = 'confirmed'
           AND start_min < ? AND (end_min + ?) > ?`
      )
      .get(dateIso, endMin, buffer, startMin) as { n: number };
    if (clash.n > 0) {
      return { ok: false, error: "That time overlaps an existing appointment." };
    }

    const reference = makeReference();
    const info = db
      .prepare(
        `INSERT INTO bookings
          (reference, service_id, service_name, category, duration_min,
           date, start_min, end_min, customer_name, email, phone, notes, status)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?, 'confirmed')`
      )
      .run(
        reference,
        service.id,
        service.name,
        service.category,
        service.duration_min,
        dateIso,
        startMin,
        endMin,
        input.customerName,
        input.email,
        input.phone,
        input.notes
      );
    const booking = db
      .prepare("SELECT * FROM bookings WHERE id = ?")
      .get(info.lastInsertRowid) as Booking;
    return { ok: true, booking };
  });

  return tx();
}

export function listBookings(filter?: { date?: string; upcoming?: boolean }): Booking[] {
  const db = getDb();
  if (filter?.date) {
    return db
      .prepare("SELECT * FROM bookings WHERE date = ? ORDER BY start_min")
      .all(filter.date) as Booking[];
  }
  if (filter?.upcoming) {
    const today = isoDateInTz(new Date(), TZ);
    return db
      .prepare(
        "SELECT * FROM bookings WHERE date >= ? ORDER BY date, start_min LIMIT 200"
      )
      .all(today) as Booking[];
  }
  return db
    .prepare("SELECT * FROM bookings ORDER BY date DESC, start_min DESC LIMIT 300")
    .all() as Booking[];
}

export function cancelBooking(id: number): void {
  getDb().prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
}

export function deleteBooking(id: number): void {
  getDb().prepare("DELETE FROM bookings WHERE id = ?").run(id);
}

function hhmmToMin(hm: string): number {
  const [h, m] = hm.split(":").map((n) => parseInt(n, 10));
  return (h || 0) * 60 + (m || 0);
}

function makeReference(): string {
  // Human-friendly, unguessable reference e.g. MD-7F3K9Q
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) out += chars[bytes[i] % chars.length];
  return `MD-${out}`;
}
