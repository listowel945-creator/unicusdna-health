import "server-only";
import { headers } from "next/headers";

// Best-effort, per-server-instance limit on public form posts and sign-in
// attempts, keyed by the visitor's IP address. The database also caps how many
// rows each form can add per minute site-wide (supabase/migrations/0002_security.sql),
// so a flood that reaches several server instances is still stopped there.

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

async function clientIp() {
  const h = await headers();
  // Vercel sets these from the real connection, so a visitor can't spoof them.
  return (h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
}

/** Returns true if this request is allowed; false once `limit` requests are used in `windowMs`. */
export async function allow(action: string, limit: number, windowMs: number) {
  const now = Date.now();
  const key = `${action}:${await clientIp()}`;
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

export const TOO_MANY = "You've sent a lot of messages in a short time. Please wait a few minutes and try again.";
