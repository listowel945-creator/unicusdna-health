import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";

// Neutralise values a spreadsheet would treat as a formula.
const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  await connection(); // always run per request, never cached
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("newsletter_subscribers").select("email, created_at, source").eq("unsubscribed", false).order("created_at");
  const rows = [["email", "subscribed_at", "source"], ...(data ?? []).map((s) => [s.email, s.created_at, s.source ?? ""])];
  const csv = rows.map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="unicusdna-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
