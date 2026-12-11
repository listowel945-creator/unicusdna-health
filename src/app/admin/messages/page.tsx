import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "../AdminNav";
import { setMessageStatus } from "../actions";

export default function MessagesPage() {
  return <Suspense fallback={<p>Loading…</p>}><Messages /></Suspense>;
}

async function Messages() {
  const { supabase, email } = await requireAdmin();
  const { data } = await supabase.from("contact_messages").select("*").neq("status", "archived").order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <AdminNav email={email} />
      <h1 className="text-3xl font-extrabold">Contact messages</h1>
      <ul className="mt-6 space-y-4">
        {(data ?? []).map((m) => (
          <li key={m.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="font-mono text-xs text-slate-500">{new Date(m.created_at).toLocaleString("en-GB")} · {m.reason} · {m.status}</p>
            <p className="mt-1 font-bold">{m.name} · <a href={`mailto:${m.email}`} className="text-helix underline">{m.email}</a></p>
            <p className="mt-2 whitespace-pre-wrap">{m.message}</p>
            <div className="mt-3 flex gap-2">
              {[["replied", "Mark replied"], ["archived", "Archive"]].map(([s, l]) => (
                <form key={s} action={setMessageStatus}>
                  <input type="hidden" name="id" value={m.id} /><input type="hidden" name="status" value={s} />
                  <button className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-bold hover:border-helix">{l}</button>
                </form>
              ))}
            </div>
          </li>
        ))}
        {!data?.length && <li className="text-slate-500">No messages.</li>}
      </ul>
    </>
  );
}
