import { NextResponse } from "next/server";
import { Client } from "pg";
import { setupSql } from "@/lib/setup-sql";

// One-time database setup without the Supabase SQL Editor.
// Needs two Vercel environment variables: SUPABASE_DB_URL and ADMIN_EMAIL.
// Safe to run more than once. Remove SUPABASE_DB_URL from Vercel afterwards.
export async function GET() {
  const url = process.env.SUPABASE_DB_URL;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!url || !adminEmail) {
    return NextResponse.json(
      { ok: false, message: "Add SUPABASE_DB_URL and ADMIN_EMAIL in Vercel → Settings → Environment Variables, redeploy, then open this page again." },
      { status: 400 },
    );
  }
  const client = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    await client.query(setupSql);
    await client.query("insert into public.admins (email) values ($1) on conflict (email) do nothing", [adminEmail]);
    const { rows } = await client.query(
      "select table_name from information_schema.tables where table_schema = 'public' and table_name in ('admins','questions','contact_messages','comments','newsletter_subscribers','page_views') order by 1",
    );
    return NextResponse.json({
      ok: true,
      message: `Database is set up and ${adminEmail} is an admin. Now delete SUPABASE_DB_URL from Vercel and redeploy.`,
      tables: rows.map((r) => r.table_name),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message.replace(/postgres(ql)?:\/\/[^\s]+/g, "[hidden]") : "Unknown error";
    return NextResponse.json({ ok: false, message: `Setup failed: ${msg}` }, { status: 500 });
  } finally {
    await client.end().catch(() => {});
  }
}
