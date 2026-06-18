import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_BYTES = 6 * 1024 * 1024; // 6 MB

// Map of allowed mime types -> extension, plus magic-byte signatures so the
// file content (not just the claimed type) is validated.
const ALLOWED: Record<string, { ext: string; sig: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", sig: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": {
    ext: "png",
    sig: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  "image/webp": {
    ext: "webp",
    sig: (b) =>
      b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  },
};

export type UploadResult =
  | { ok: true; publicPath: string }
  | { ok: false; error: string };

export async function saveImage(file: File): Promise<UploadResult> {
  if (!file || typeof file.arrayBuffer !== "function") {
    return { ok: false, error: "No image supplied" };
  }
  const spec = ALLOWED[file.type];
  if (!spec) {
    return { ok: false, error: "Only JPG, PNG or WebP images are allowed" };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "Image must be 6 MB or smaller" };
  }

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length === 0) return { ok: false, error: "Empty file" };
  if (!spec.sig(buf)) {
    return { ok: false, error: "File content does not match an image" };
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${spec.ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  return { ok: true, publicPath: `/uploads/${name}` };
}

export async function deleteUpload(publicPath: string): Promise<void> {
  // Only ever delete inside the uploads dir.
  if (!publicPath.startsWith("/uploads/")) return;
  const safe = path.basename(publicPath);
  const full = path.join(UPLOAD_DIR, safe);
  try {
    await fs.unlink(full);
  } catch {
    /* already gone */
  }
}
