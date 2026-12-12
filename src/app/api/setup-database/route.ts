import { NextResponse } from "next/server";
import { Client } from "pg";
import { setupSql } from "@/lib/setup-sql";

// One-time database setup without the Supabase SQL Editor.
// Needs Vercel environment variables SUPABASE_DB_URL and ADMIN_EMAIL.
// Optional SUPABASE_DB_PASSWORD: the plain database password. If set, it is
// used instead of the password inside the URL, so special characters and
// leftover [brackets] can't break the connection.
// Safe to run more than once. Remove SUPABASE_DB_URL / SUPABASE_DB_PASSWORD afterwards.

function projectRef() {
  const m = process.env.NEXT_PUBLIC_SUPABASE_URL?.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/);
  return m?.[1];
}

export async function GET() {
  const rawUrl = process.env.SUPABASE_DB_URL?.trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!rawUrl || !adminEmail) {
    return NextResponse.json(
      { ok: false, message: "Add SUPABASE_DB_URL and ADMIN_EMAIL in Vercel → Settings → Environment Variables, redeploy, then open this page again." },
      { status: 400 },
    );
  }

  let url: URL;
  try {
    url = new URL(rawUrl.replace(/^postgresql:/, "postgres:"));
  } catch {
    return NextResponse.json({ ok: false, message: "SUPABASE_DB_URL is not a valid connection string. Copy it again from Supabase → Connect." }, { status: 400 });
  }

  const ref = projectRef();
  const host = url.hostname;
  const isPooler = host.endsWith("pooler.supabase.com");
  let user = decodeURIComponent(url.username);
  const fixes: string[] = [];
  // The shared pooler needs the user "postgres.<project-ref>".
  if (isPooler && user === "postgres" && ref) {
    user = `postgres.${ref}`;
    fixes.push(`user changed to postgres.${ref} (the pooler needs the project id)`);
  }
  let password = process.env.SUPABASE_DB_PASSWORD ?? decodeURIComponent(url.password);
  if (process.env.SUPABASE_DB_PASSWORD) fixes.push("using SUPABASE_DB_PASSWORD");
  if (/^\[.*\]$/.test(password)) {
    password = password.slice(1, -1);
    fixes.push("removed [ ] around the password");
  }

  const diagnostics = {
    host,
    port: url.port || "5432",
    user,
    passwordLength: password.length,
    passwordIsPlaceholder: /YOUR-PASSWORD/i.test(password),
    projectRefFromSupabaseUrl: ref ?? null,
    hostMatchesProject: isPooler ? user.endsWith(`.${ref}`) : host.includes(ref ?? "?"),
    fixesApplied: fixes,
    deployment: process.env.VERCEL_ENV ?? "local",
  };

  const client = new Client({
    host,
    port: Number(url.port || 5432),
    user,
    password,
    database: url.pathname.slice(1) || "postgres",
    ssl: { rejectUnauthorized: false },
  });
  try {
    await client.connect();
    await client.query(setupSql);
    await client.query("insert into public.admins (email) values ($1) on conflict (email) do nothing", [adminEmail]);
    const { rows } = await client.query(
      "select table_name from information_schema.tables where table_schema = 'public' and table_name in ('admins','questions','contact_messages','comments','newsletter_subscribers','page_views') order by 1",
    );
    return NextResponse.json({
      ok: true,
      message: `Database is set up and ${adminEmail} is an admin. Now delete SUPABASE_DB_URL (and SUPABASE_DB_PASSWORD) from Vercel and redeploy.`,
      tables: rows.map((r) => r.table_name),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message.replace(/postgres(ql)?:\/\/[^\s]+/g, "[hidden]") : "Unknown error";
    return NextResponse.json({ ok: false, message: `Setup failed: ${msg}`, diagnostics }, { status: 500 });
  } finally {
    await client.end().catch(() => {});
  }
}
