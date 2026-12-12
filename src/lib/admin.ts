import "server-only";
import { redirect } from "next/navigation";
import { createAuthClient } from "./supabase/server";
import { supabaseConfigured } from "./supabase/env";

/** Returns a Supabase client for a signed-in admin, or redirects to the login page. */
export async function requireAdmin() {
  if (!supabaseConfigured) redirect("/admin/login");
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email;
  if (!email) redirect("/admin/login");
  // Same check the database's security rules use (case-insensitive email match).
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/login?error=not-admin");
  return { supabase, email };
}
