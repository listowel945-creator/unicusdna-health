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
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    // Show what was checked, so a mismatch or a database problem is visible on the login page.
    const params = new URLSearchParams({ error: "not-admin", as: email });
    if (error) params.set("detail", `${error.code ?? ""} ${error.message}`.trim().slice(0, 200));
    redirect(`/admin/login?${params}`);
  }
  return { supabase, email };
}
