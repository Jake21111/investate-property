import { getDb } from "./db";
import type { ShopSettings } from "@/lib/types";

export const DEFAULT_SETTINGS: ShopSettings = {
  name: "Mr. Dapper",
  tagline: "Barber & Tattoo",
  about:
    "Established with an old-world devotion to craft, Mr. Dapper blends classic barbering, fine-art tattooing and meticulous piercing under one roof. Every cut, every line and every detail is treated as a small ceremony — unhurried, precise and entirely yours.",
  address: "Triq ir-Repubblika, Valletta, Malta",
  phone: "+356 2100 0000",
  email: "hello@mrdapper.mt",
  instagram: "https://instagram.com/mrdapper",
  facebook: "https://facebook.com/mrdapper",
  mapEmbed:
    "https://www.google.com/maps?q=Valletta,Malta&output=embed",
  slotStepMin: 15,
  bufferMin: 0,
  leadTimeHours: 2,
  maxAdvanceDays: 60,
  hours: [
    { closed: true, open: "10:00", close: "16:00" }, // Sun
    { closed: false, open: "09:00", close: "19:00" }, // Mon
    { closed: false, open: "09:00", close: "19:00" }, // Tue
    { closed: false, open: "09:00", close: "19:00" }, // Wed
    { closed: false, open: "09:00", close: "20:00" }, // Thu
    { closed: false, open: "09:00", close: "20:00" }, // Fri
    { closed: false, open: "09:00", close: "18:00" }, // Sat
  ],
};

const KEY = "shop";

export function getSettings(): ShopSettings {
  const db = getDb();
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(KEY) as
    | { value: string }
    | undefined;
  if (!row) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(row.value) as Partial<ShopSettings>;
    // Merge so newly added fields always have a default.
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      hours:
        Array.isArray(parsed.hours) && parsed.hours.length === 7
          ? parsed.hours
          : DEFAULT_SETTINGS.hours,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(next: ShopSettings): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(KEY, JSON.stringify(next));
}
