import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "../AdminNav";
import { setCommentStatus } from "../actions";

export default function CommentsPage() {
  return <Suspense fallback={<p>Loading…</p>}><Comments /></Suspense>;
}

async function Comments() {
  const { supabase, email } = await requireAdmin();
  const { data } = await supabase.from("comments").select("id, created_at, content_slug, display_name, body, status").eq("status", "pending").order("created_at", { ascending: true }).limit(100);
  return (
    <>
      <AdminNav email={email} />
      <h1 className="text-3xl font-extrabold">Comments to moderate</h1>
      <p className="mt-1 text-slate-600">Nothing appears on the site until you approve it. Reject anything giving personal medical advice, promoting products or revealing someone&apos;s identity.</p>
      <ul className="mt-6 space-y-4">
        {(data ?? []).map((c) => (
          <li key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="font-mono text-xs text-slate-500">{new Date(c.created_at).toLocaleString("en-GB")} · on <a className="text-helix underline" href={`/articles/${c.content_slug}`}>{c.content_slug}</a> · {c.display_name}</p>
            <p className="mt-2 whitespace-pre-wrap">{c.body}</p>
            <div className="mt-3 flex gap-2">
              {[["approved", "Approve", "bg-fact text-white"], ["rejected", "Reject", "border border-slate-300"], ["delete", "Delete", "text-myth"]].map(([s, l, cls]) => (
                <form key={s} action={setCommentStatus}>
                  <input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value={s} />
                  <button className={`rounded-full px-4 py-1.5 text-sm font-bold ${cls}`}>{l}</button>
                </form>
              ))}
            </div>
          </li>
        ))}
        {!data?.length && <li className="text-slate-500">All caught up. No comments waiting.</li>}
      </ul>
    </>
  );
}
