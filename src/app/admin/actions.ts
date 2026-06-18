"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/guard";
import {
  serviceSchema,
  settingsSchema,
  passwordChangeSchema,
  categoryEnum,
} from "@/lib/validation";
import {
  createService,
  updateService,
  deleteService,
  addGalleryItem,
  deleteGalleryItem,
  getGalleryItem,
} from "@/server/content";
import { cancelBooking, deleteBooking } from "@/server/booking";
import { saveSettings } from "@/server/settings";
import { saveImage, deleteUpload } from "@/server/uploads";
import { setAdminPassword, verifyPassword } from "@/server/auth";
import type { ShopSettings } from "@/lib/types";

export type ActionState = { ok?: boolean; error?: string; message?: string };

function num(v: FormDataEntryValue | null): number {
  return Math.round(Number(v ?? 0));
}

/* --------------------------- Services --------------------------- */

export async function saveServiceAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  // Price entered in euros; store cents.
  const euros = Number(form.get("price") ?? 0);
  const parsed = serviceSchema.safeParse({
    category: form.get("category"),
    name: form.get("name"),
    description: form.get("description"),
    price_cents: Math.round(euros * 100),
    duration_min: num(form.get("duration_min")),
    active: form.get("active") ? 1 : 0,
    sort: num(form.get("sort")),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Invalid service" };
  }
  const id = num(form.get("id"));
  if (id > 0) {
    updateService(id, parsed.data);
  } else {
    createService(parsed.data);
  }
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/book");
  return { ok: true, message: "Service saved" };
}

export async function deleteServiceAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = num(form.get("id"));
  if (id > 0) deleteService(id);
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true, message: "Service removed" };
}

/* --------------------------- Gallery --------------------------- */

export async function uploadGalleryAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const cat = categoryEnum.safeParse(form.get("category"));
  if (!cat.success) return { error: "Choose a valid category" };
  const file = form.get("image");
  if (!(file instanceof File)) return { error: "Choose an image to upload" };

  const result = await saveImage(file);
  if (!result.ok) return { error: result.error };

  addGalleryItem({
    category: cat.data,
    title: String(form.get("title") ?? "").slice(0, 120),
    image_path: result.publicPath,
  });
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/gallery");
  return { ok: true, message: "Image added to gallery" };
}

export async function deleteGalleryAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = num(form.get("id"));
  const item = getGalleryItem(id);
  if (item) {
    await deleteUpload(item.image_path);
    deleteGalleryItem(id);
  }
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/gallery");
  return { ok: true, message: "Image removed" };
}

/* --------------------------- Bookings --------------------------- */

export async function cancelBookingAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = num(form.get("id"));
  if (id > 0) cancelBooking(id);
  revalidatePath("/admin");
  return { ok: true, message: "Booking cancelled" };
}

export async function deleteBookingAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = num(form.get("id"));
  if (id > 0) deleteBooking(id);
  revalidatePath("/admin");
  return { ok: true, message: "Booking deleted" };
}

/* --------------------------- Settings --------------------------- */

export async function saveSettingsAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const hours = [];
  for (let i = 0; i < 7; i++) {
    hours.push({
      closed: form.get(`closed_${i}`) ? true : false,
      open: String(form.get(`open_${i}`) ?? "09:00"),
      close: String(form.get(`close_${i}`) ?? "18:00"),
    });
  }
  const candidate = {
    name: form.get("name"),
    tagline: form.get("tagline"),
    about: form.get("about"),
    address: form.get("address"),
    phone: form.get("phone"),
    email: form.get("email"),
    instagram: form.get("instagram"),
    facebook: form.get("facebook"),
    mapEmbed: form.get("mapEmbed"),
    slotStepMin: num(form.get("slotStepMin")),
    bufferMin: num(form.get("bufferMin")),
    leadTimeHours: num(form.get("leadTimeHours")),
    maxAdvanceDays: num(form.get("maxAdvanceDays")),
    hours,
  };
  const parsed = settingsSchema.safeParse(candidate);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Invalid settings" };
  }
  saveSettings(parsed.data as ShopSettings);
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/book");
  return { ok: true, message: "Settings saved" };
}

/* --------------------------- Password --------------------------- */

export async function changePasswordAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = passwordChangeSchema.safeParse({
    current: form.get("current"),
    next: form.get("next"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Invalid password" };
  }
  if (!verifyPassword(parsed.data.current)) {
    return { error: "Current password is incorrect" };
  }
  setAdminPassword(parsed.data.next);
  return { ok: true, message: "Password updated" };
}
