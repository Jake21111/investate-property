import { z } from "zod";

export const categoryEnum = z.enum(["barber", "tattoo", "piercing"]);

export const bookingSchema = z.object({
  serviceId: z.coerce.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  startMin: z.coerce.number().int().min(0).max(24 * 60),
  customerName: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Enter a valid email").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Enter a valid phone number")
    .max(30)
    .regex(/^[0-9+()\-\s]+$/, "Enter a valid phone number"),
  notes: z.string().trim().max(500).optional().default(""),
  consent: z.literal(true, { errorMap: () => ({ message: "Consent is required" }) }),
});

export const serviceSchema = z.object({
  category: categoryEnum,
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).optional().default(""),
  price_cents: z.coerce.number().int().min(0).max(10_000_00),
  duration_min: z.coerce.number().int().min(5).max(600),
  active: z.coerce.number().int().min(0).max(1),
  sort: z.coerce.number().int().min(0).max(9999),
});

export const loginSchema = z.object({
  password: z.string().min(1).max(200),
});

export const passwordChangeSchema = z.object({
  current: z.string().min(1).max(200),
  next: z.string().min(8, "Use at least 8 characters").max(200),
});

const dayHours = z.object({
  closed: z.boolean(),
  open: z.string().regex(/^\d{2}:\d{2}$/),
  close: z.string().regex(/^\d{2}:\d{2}$/),
});

export const settingsSchema = z.object({
  name: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(120),
  about: z.string().trim().max(2000),
  address: z.string().trim().max(200),
  phone: z.string().trim().max(40),
  email: z.string().trim().email().max(120),
  instagram: z.string().trim().max(200),
  facebook: z.string().trim().max(200),
  mapEmbed: z.string().trim().max(600),
  slotStepMin: z.coerce.number().int().min(5).max(120),
  bufferMin: z.coerce.number().int().min(0).max(120),
  leadTimeHours: z.coerce.number().int().min(0).max(72),
  maxAdvanceDays: z.coerce.number().int().min(1).max(365),
  hours: z.array(dayHours).length(7),
});
