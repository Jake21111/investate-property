import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "mr-dapper.db");

// Cache the connection across hot-reloads in dev so we don't exhaust handles.
const globalForDb = globalThis as unknown as { __dapperDb?: Database.Database };

function createConnection(): Database.Database {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  seedIfEmpty(db);
  return db;
}

function seedIfEmpty(db: Database.Database) {
  const count = db.prepare("SELECT COUNT(*) AS n FROM services").get() as { n: number };
  if (count.n > 0) return;

  const insert = db.prepare(
    `INSERT INTO services (category, name, description, price_cents, duration_min, active, sort)
     VALUES (@category, @name, @description, @price_cents, @duration_min, 1, @sort)`
  );
  const seed = db.transaction((rows: Record<string, unknown>[]) => {
    rows.forEach((r) => insert.run(r));
  });

  seed([
    // Barbering
    { category: "barber", name: "Signature Cut", description: "Consultation, cut & style", price_cents: 2500, duration_min: 45, sort: 1 },
    { category: "barber", name: "Skin Fade", description: "Precision fade, sharp finish", price_cents: 2200, duration_min: 40, sort: 2 },
    { category: "barber", name: "Beard Sculpt", description: "Shape, line-up & hot towel", price_cents: 1500, duration_min: 25, sort: 3 },
    { category: "barber", name: "Cut & Beard", description: "The full Dapper treatment", price_cents: 3500, duration_min: 60, sort: 4 },
    { category: "barber", name: "Kids Cut", description: "Under 12s", price_cents: 1500, duration_min: 30, sort: 5 },
    // Tattoo
    { category: "tattoo", name: "Tattoo Consultation", description: "Design chat & quote", price_cents: 0, duration_min: 30, sort: 1 },
    { category: "tattoo", name: "Small Tattoo", description: "Up to palm-size, single session", price_cents: 8000, duration_min: 90, sort: 2 },
    { category: "tattoo", name: "Half-Day Session", description: "Larger custom work", price_cents: 25000, duration_min: 240, sort: 3 },
    { category: "tattoo", name: "Fine-Line Piece", description: "Delicate detailed linework", price_cents: 12000, duration_min: 120, sort: 4 },
    // Piercing
    { category: "piercing", name: "Ear Lobe Piercing", description: "Single or pair, incl. jewellery", price_cents: 3000, duration_min: 20, sort: 1 },
    { category: "piercing", name: "Helix / Cartilage", description: "Sterile, incl. titanium jewellery", price_cents: 4000, duration_min: 25, sort: 2 },
    { category: "piercing", name: "Nose Piercing", description: "Nostril, incl. jewellery", price_cents: 3500, duration_min: 20, sort: 3 },
    { category: "piercing", name: "Jewellery Change", description: "Professional swap & check", price_cents: 1500, duration_min: 15, sort: 4 },
  ]);
}

export function getDb(): Database.Database {
  if (!globalForDb.__dapperDb) {
    globalForDb.__dapperDb = createConnection();
  }
  return globalForDb.__dapperDb;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      category     TEXT NOT NULL,             -- barber | tattoo | piercing
      name         TEXT NOT NULL,
      description  TEXT NOT NULL DEFAULT '',
      price_cents  INTEGER NOT NULL DEFAULT 0,
      duration_min INTEGER NOT NULL DEFAULT 30,
      active       INTEGER NOT NULL DEFAULT 1,
      sort         INTEGER NOT NULL DEFAULT 0,
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      category   TEXT NOT NULL,               -- barber | tattoo | piercing
      title      TEXT NOT NULL DEFAULT '',
      image_path TEXT NOT NULL,
      sort       INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      reference     TEXT NOT NULL UNIQUE,
      service_id    INTEGER,
      service_name  TEXT NOT NULL,
      category      TEXT NOT NULL,
      duration_min  INTEGER NOT NULL,
      date          TEXT NOT NULL,            -- YYYY-MM-DD (Malta local)
      start_min     INTEGER NOT NULL,         -- minutes from midnight
      end_min       INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      email         TEXT NOT NULL,
      phone         TEXT NOT NULL,
      notes         TEXT NOT NULL DEFAULT '',
      status        TEXT NOT NULL DEFAULT 'confirmed', -- confirmed | cancelled
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date, status);
    CREATE INDEX IF NOT EXISTS idx_services_cat ON services(category, active);
    CREATE INDEX IF NOT EXISTS idx_gallery_cat ON gallery(category);
  `);
}
