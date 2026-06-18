// Lightweight in-memory rate limiter (per-process). Suitable for a single
// shop instance. For multi-instance deployments swap for a shared store.

interface Bucket {
  count: number;
  resetAt: number;
  limit: number;
}

const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs, limit });
    return { ok: true, retryAfter: 0 };
  }
  if (bucket.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { ok: true, retryAfter: 0 };
}

// Read-only check: is this key currently at/over its limit, without bumping it?
// Used for backstops that must not be reset by an attacker rotating inputs.
export function isLimited(key: string): boolean {
  const bucket = buckets.get(key);
  if (!bucket || Date.now() > bucket.resetAt) return false;
  return bucket.count >= bucket.limit;
}

// Occasionally evict stale buckets so the map can't grow unbounded.
let lastSweep = Date.now();
export function maybeSweep() {
  const now = Date.now();
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [k, b] of buckets) if (now > b.resetAt) buckets.delete(k);
}

export function clientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return headers.get("x-real-ip") || "unknown";
}
