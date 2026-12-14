import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "./AdminNav";
import { importStarterContent, refreshSiteContent } from "./actions";
import { sanityConfigured } from "@/sanity/env";

export default function AdminHome({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Overview searchParams={searchParams} />
    </Suspense>
  );
}

async function count(q: PromiseLike<{ count: number | null }>) {
  return (await q).count ?? 0;
}

async function Overview({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const { supabase, email, mfaOn } = await requireAdmin();
  const params = await searchParams;
  const [newQuestions, pendingComments, newMessages, subscribers, views] = await Promise.all([
    count(supabase.from("questions").select("*", { count: "exact", head: true }).eq("status", "new")),
    count(supabase.from("comments").select("id", { count: "exact", head: true }).eq("status", "pending")),
    count(supabase.from("contact_messages").select("*", { count: "exact", head: true }).eq("status", "new")),
    count(supabase.from("newsletter_subscribers").select("*", { count: "exact", head: true }).eq("unsubscribed", false)),
    supabase.from("page_views").select("path, views").order("views", { ascending: false }).limit(10),
  ]);
  const totalViews = (views.data ?? []).reduce((s, r) => s + Number(r.views), 0);
  const cards = [
    { label: "New questions", value: newQuestions, href: "/admin/questions" },
    { label: "Comments to moderate", value: pendingComments, href: "/admin/comments" },
    { label: "New messages", value: newMessages, href: "/admin/messages" },
    { label: "Newsletter subscribers", value: subscribers, href: "/admin/subscribers" },
  ];

  return (
    <>
      <AdminNav email={email} />
      <h1 className="text-3xl font-extrabold">Overview</h1>
      {!mfaOn && <p className="mt-4 rounded-xl bg-amber-50 p-4">Protect this dashboard: <Link href="/admin/security" className="font-bold text-helix underline">switch on two-step sign-in</Link>. It takes two minutes with an authenticator app.</p>}
      {params.refreshed && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-4 font-semibold text-fact">Site refreshed. Everything published in the content editor is now live.</p>}
      {params.import === "done" && <p className="mt-4 rounded-xl bg-emerald-50 p-4 font-semibold text-fact">Starter content imported. Open the content editor to review and sign it off.</p>}
      {params.import === "error" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4">Import failed. Sanity said: <code className="break-all">{String(params.detail ?? "unknown error")}</code>. Check that <code>SANITY_API_WRITE_TOKEN</code> in Vercel is an <strong>Editor</strong> token for project vtm6pz0b.</p>}
      {params.import === "missing-token" && <p className="mt-4 rounded-xl bg-amber-50 p-4">Add <code>SANITY_API_WRITE_TOKEN</code> in Vercel first (see SETUP.md), redeploy, then try again.</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-helix">
            <p className="text-sm text-slate-600">{c.label}</p>
            <p className="mt-1 text-4xl font-extrabold">{c.value}</p>
          </Link>
        ))}
      </div>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-extrabold">Most viewed pages</h2>
          <p className="text-sm text-slate-500">{totalViews.toLocaleString()} views across the top 10 pages</p>
          <ol className="mt-4 space-y-2">
            {(views.data ?? []).map((r) => (
              <li key={r.path} className="flex justify-between gap-4 text-sm">
                <a href={r.path} className="truncate text-helix underline">{r.path}</a>
                <span className="font-mono">{Number(r.views).toLocaleString()}</span>
              </li>
            ))}
            {!views.data?.length && <li className="text-sm text-slate-500">No views recorded yet.</li>}
          </ol>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-extrabold">Content</h2>
          <p className="mt-1 text-sm text-slate-600">Write, edit, schedule and feature articles, videos, myth busters and medicine guides in the content editor.</p>
          <Link href="/studio" className="mt-4 inline-block rounded-full bg-helix px-5 py-2.5 font-bold text-white hover:bg-helix-600">Open content editor</Link>
          {sanityConfigured && (
            <form action={refreshSiteContent} className="mt-6 border-t border-slate-100 pt-4">
              <p className="text-sm text-slate-600">Just published something? The site updates by itself within seconds. If it hasn&apos;t, refresh it now.</p>
              <button className="mt-3 rounded-full border border-slate-300 px-4 py-2 text-sm font-bold hover:border-helix hover:text-helix">Refresh site now</button>
            </form>
          )}
          {sanityConfigured && (
            <form action={importStarterContent} className="mt-6 border-t border-slate-100 pt-4">
              <p className="text-sm text-slate-600">First time? Copy the sample articles, myths and medicine guides into the editor so you can review and sign them off. Existing items are never overwritten.</p>
              <button className="mt-3 rounded-full border border-slate-300 px-4 py-2 text-sm font-bold hover:border-helix hover:text-helix">Import starter content</button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
