// Trim: a pasted value with a trailing space or line break breaks every request.
// Keep only the origin (https://<ref>.supabase.co): a pasted URL ending in /rest/v1/ or similar breaks sign-in.
function originOf(raw: string) {
  try {
    return new URL(raw).origin;
  } catch {
    return raw;
  }
}
export const supabaseUrl = originOf((process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim());
export const supabaseKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
export const supabaseConfigured = supabaseUrl.startsWith("https://") && supabaseKey.length > 20;
