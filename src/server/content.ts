import { getDb } from "./db";
import type { Category, GalleryItem, Service } from "@/lib/types";

/* ---------------------------- Services ---------------------------- */

export function listServices(opts?: { activeOnly?: boolean; category?: Category }): Service[] {
  const db = getDb();
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (opts?.activeOnly) where.push("active = 1");
  if (opts?.category) {
    where.push("category = ?");
    args.push(opts.category);
  }
  const sql =
    "SELECT * FROM services" +
    (where.length ? " WHERE " + where.join(" AND ") : "") +
    " ORDER BY category, sort, name";
  return db.prepare(sql).all(...args) as Service[];
}

export function getService(id: number): Service | undefined {
  return getDb().prepare("SELECT * FROM services WHERE id = ?").get(id) as Service | undefined;
}

export function getActiveService(id: number): Service | undefined {
  return getDb()
    .prepare("SELECT * FROM services WHERE id = ? AND active = 1")
    .get(id) as Service | undefined;
}

export interface ServiceInput {
  category: Category;
  name: string;
  description: string;
  price_cents: number;
  duration_min: number;
  active: number;
  sort: number;
}

export function createService(s: ServiceInput): number {
  const info = getDb()
    .prepare(
      `INSERT INTO services (category, name, description, price_cents, duration_min, active, sort)
       VALUES (?,?,?,?,?,?,?)`
    )
    .run(s.category, s.name, s.description, s.price_cents, s.duration_min, s.active, s.sort);
  return Number(info.lastInsertRowid);
}

export function updateService(id: number, s: ServiceInput): void {
  getDb()
    .prepare(
      `UPDATE services SET category=?, name=?, description=?, price_cents=?, duration_min=?, active=?, sort=?
       WHERE id=?`
    )
    .run(s.category, s.name, s.description, s.price_cents, s.duration_min, s.active, s.sort, id);
}

export function deleteService(id: number): void {
  getDb().prepare("DELETE FROM services WHERE id = ?").run(id);
}

/* ---------------------------- Gallery ---------------------------- */

export function listGallery(category?: Category): GalleryItem[] {
  const db = getDb();
  if (category) {
    return db
      .prepare("SELECT * FROM gallery WHERE category = ? ORDER BY sort, created_at DESC")
      .all(category) as GalleryItem[];
  }
  return db.prepare("SELECT * FROM gallery ORDER BY sort, created_at DESC").all() as GalleryItem[];
}

export function addGalleryItem(item: { category: Category; title: string; image_path: string }): number {
  const info = getDb()
    .prepare("INSERT INTO gallery (category, title, image_path) VALUES (?,?,?)")
    .run(item.category, item.title, item.image_path);
  return Number(info.lastInsertRowid);
}

export function getGalleryItem(id: number): GalleryItem | undefined {
  return getDb().prepare("SELECT * FROM gallery WHERE id = ?").get(id) as GalleryItem | undefined;
}

export function deleteGalleryItem(id: number): void {
  getDb().prepare("DELETE FROM gallery WHERE id = ?").run(id);
}
