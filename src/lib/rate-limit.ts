import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createServiceClient, serviceConfigured } from "./supabase/service";

// Per-visitor limits on public form posts, AI questions and sign-in attempts.
// The count is kept in the database (public.hit_rate_limit, see
// supabase/migrations/0006_security_hardening.sql), so it holds across every
// server instance. If the database can't be reached, a per-instance memory
// count is used instead so the site keeps working.

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

async function clientIp() {
  const h = await headers();
  // Vercel sets these from the real connection, so a visitor can't spoof them.
  return (h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
}

const salt = (process.env.IP_HASH_SALT || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "unicusdna").trim();

/** A one-way fingerprint of the visitor's IP address, so raw addresses are never stored. */
export async function visitorId() {
  return createHash("sha256").update(`${salt}:${await clientIp()}`).digest("hex").slice(0, 32);
}

function allowInMemory(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

async function hit(key: string, limit: number, windowMs: number) {
  if (serviceConfigured) {
    const { data, error } = await createServiceClient().rpc("hit_rate_limit", {
      p_key: key, p_limit: limit, p_window_seconds: Math.ceil(windowMs / 1000),
    });
    if (!error && typeof data === "boolean") return data;
  }
  return allowInMemory(key, limit, windowMs);
}

/** Returns true if this visitor may do `action` again; false once `limit` uses are spent in `windowMs`. */
export async function allow(action: string, limit: number, windowMs: number) {
  return hit(`${action}:${await visitorId()}`, limit, windowMs);
}

/** A cap shared by all visitors together, such as a daily ceiling on paid AI answers. */
export async function allowGlobal(action: string, limit: number, windowMs: number) {
  return hit(`${action}:all`, limit, windowMs);
}

export const TOO_MANY = "You've sent a lot of messages in a short time. Please wait a few minutes and try again.";
