// Utility: (re)set the admin password from the ADMIN_PASSWORD env var.
// The site self-seeds services and settings on first run, so this script is
// only needed to set or reset the studio admin password.
//
//   ADMIN_PASSWORD="your-strong-password" npm run seed
//
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, "mr-dapper.db"));

db.exec(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);

const password = process.env.ADMIN_PASSWORD;
if (!password) {
  console.error("Set ADMIN_PASSWORD before running, e.g.:");
  console.error('  ADMIN_PASSWORD="Strong#Pass2026" npm run seed');
  process.exit(1);
}
if (password.length < 8) {
  console.error("Please use a password of at least 8 characters.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
db.prepare(
  `INSERT INTO settings (key, value) VALUES ('admin_hash', ?)
   ON CONFLICT(key) DO UPDATE SET value = excluded.value`
).run(hash);

console.log("✓ Admin password updated.");
