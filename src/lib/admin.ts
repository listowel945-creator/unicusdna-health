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
  const { data: rows } = await supabase.from("admins").select("email").eq("email", email.toLowerCase()).limit(1);
  if (!rows?.length) redirect("/admin/login?error=not-admin");
  return { supabase, email };
}
