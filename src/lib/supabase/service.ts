import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

// Server-only key that bypasses Row Level Security. Used only by the Ask assistant to
// search the library and log answers. Never import this from a client component.
const serviceKey = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
export const serviceConfigured = supabaseUrl.startsWith("https://") && serviceKey.length > 20;

export function createServiceClient() {
  return createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
