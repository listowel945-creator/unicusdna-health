import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "../AdminNav";
import { setSubscriberStatus } from "../actions";

export default function SubscribersPage() {
  return <Suspense fallback={<p>Loading…</p>}><Subscribers /></Suspense>;
}

async function Subscribers() {
  const { supabase, email } = await requireAdmin();
  const { data } = await supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }).limit(500);
  const active = (data ?? []).filter((s) => !s.unsubscribed).length;
  return (
    <>
      <AdminNav email={email} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Newsletter subscribers</h1>
          <p className="mt-1 text-slate-600">{active} active. Download the list to import it into your email tool (for example Brevo or MailerLite).</p>
        </div>
        <a href="/admin/subscribers/export" className="rounded-full bg-helix px-5 py-2.5 text-sm font-bold text-white hover:opacity-90">Download CSV</a>
      </div>
      <ul className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {(data ?? []).map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
            <span className={s.unsubscribed ? "text-slate-400 line-through" : "font-bold"}>{s.email}</span>
            <span className="font-mono text-xs text-slate-500">{new Date(s.created_at).toLocaleDateString("en-GB")} · {s.source ?? "site"}</span>
            <form action={setSubscriberStatus} className="ml-auto">
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="unsubscribed" value={s.unsubscribed ? "false" : "true"} />
              <button className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-bold hover:border-helix">{s.unsubscribed ? "Resubscribe" : "Unsubscribe"}</button>
            </form>
          </li>
        ))}
        {!data?.length && <li className="px-5 py-4 text-slate-500">No subscribers yet.</li>}
      </ul>
    </>
  );
}
