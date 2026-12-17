import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "../AdminNav";
import { replyAsAuthor, setCommentStatus } from "../actions";

type Row = { id: string; created_at: string; content_slug: string; display_name: string; body: string; status: string; parent_id: string | null; is_author: boolean; report_count: number };

export default function CommentsPage({ searchParams }: PageProps<"/admin/comments">) {
  return <Suspense fallback={<p>Loading…</p>}><Comments searchParams={searchParams} /></Suspense>;
}

const pageFor = (slug: string) => (slug.startsWith("note-") ? `/practice-notes/${slug.slice(5)}` : `/articles/${slug}`);
const COLS = "id, created_at, content_slug, display_name, body, status, parent_id, is_author, report_count";

function Buttons({ c, actions }: { c: Row; actions: [string, string, string][] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {actions.map(([s, l, cls]) => (
        <form key={s} action={setCommentStatus}>
          <input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value={s} />
          <button className={`rounded-full px-4 py-1.5 text-sm font-bold ${cls}`}>{l}</button>
        </form>
      ))}
    </div>
  );
}

function ReplyForm({ c }: { c: Row }) {
  return (
    <details className="mt-3">
      <summary className="cursor-pointer text-sm font-bold text-helix">Reply as author</summary>
      <form action={replyAsAuthor} className="mt-2 space-y-2">
        <input type="hidden" name="parent_id" value={c.parent_id ?? c.id} />
        <input type="hidden" name="content_slug" value={c.content_slug} />
        <input name="display_name" defaultValue="UnicusDNA Pharmacist" maxLength={60} aria-label="Name shown on your reply" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm sm:w-72" />
        <textarea name="body" required maxLength={2000} rows={3} aria-label="Your reply" className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        <p className="text-xs text-slate-500">Appears straight away with a &quot;Pharmacist (author)&quot; badge. Keep it general: no personal medical advice, no identifiable details.</p>
        <button className="rounded-full bg-helix px-4 py-1.5 text-sm font-bold text-white">Post reply</button>
      </form>
    </details>
  );
}

function Item({ c, reasons, children }: { c: Row; reasons?: string[]; children: React.ReactNode }) {
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="font-mono text-xs text-slate-500">
        {new Date(c.created_at).toLocaleString("en-GB")} · on <a className="text-helix underline" href={pageFor(c.content_slug)}>{c.content_slug}</a> · {c.display_name}
        {c.parent_id && " · reply"}{c.is_author && " · you"}
      </p>
      <p className="mt-2 whitespace-pre-wrap">{c.body}</p>
      {c.report_count > 0 && (
        <p className="mt-2 text-sm font-semibold text-myth">Reported {c.report_count}×{reasons?.length ? `: ${[...new Set(reasons)].join(", ")}` : ""}</p>
      )}
      {children}
    </li>
  );
}

async function Comments({ searchParams }: { searchParams: PageProps<"/admin/comments">["searchParams"] }) {
  const { supabase, email } = await requireAdmin();
  const { error: replyError } = await searchParams;
  const [pending, reported, recent, reports] = await Promise.all([
    supabase.from("comments").select(COLS).eq("status", "pending").order("created_at", { ascending: true }).limit(100),
    supabase.from("comments").select(COLS).eq("status", "approved").gt("report_count", 0).order("created_at", { ascending: false }).limit(100),
    supabase.from("comments").select(COLS).eq("status", "approved").like("content_slug", "note-%").order("created_at", { ascending: false }).limit(50),
    supabase.from("comment_reports").select("comment_id, reason").limit(1000),
  ]);
  const reasonsFor = (id: string) => (reports.data ?? []).filter((r) => r.comment_id === id).map((r) => r.reason);
  const dbError = (pending.error || recent.error) && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm">Practice-notes discussion needs the database update <code>0003_practice_notes.sql</code> ({(pending.error ?? recent.error)?.message}).</p>;

  return (
    <>
      <AdminNav email={email} />
      <h1 className="text-3xl font-extrabold">Comments &amp; discussions</h1>
      <p className="mt-1 text-slate-600">
        Article comments wait for your approval. Practice-note comments go live at once; three reader reports hide one until you review it.
        Hide anything giving personal medical advice, promoting products, or that could identify a patient or anyone else.
      </p>
      {typeof replyError === "string" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-semibold text-myth">Reply not posted: {replyError}</p>}
      {dbError}

      <h2 className="mt-8 text-xl font-extrabold">Waiting for you</h2>
      <ul className="mt-3 space-y-4">
        {((pending.data ?? []) as Row[]).map((c) => (
          <Item key={c.id} c={c} reasons={reasonsFor(c.id)}>
            <Buttons c={c} actions={[["approved", c.report_count ? "Restore" : "Approve", "bg-fact text-white"], ["rejected", "Hide", "border border-slate-300"], ["delete", "Delete", "text-myth"]]} />
          </Item>
        ))}
        {!pending.data?.length && <li className="text-slate-500">All caught up. Nothing waiting.</li>}
      </ul>

      <h2 className="mt-10 text-xl font-extrabold">Reported, still visible</h2>
      <ul className="mt-3 space-y-4">
        {((reported.data ?? []) as Row[]).map((c) => (
          <Item key={c.id} c={c} reasons={reasonsFor(c.id)}>
            <Buttons c={c} actions={[["approved", "Keep (clear reports)", "border border-slate-300"], ["rejected", "Hide", "bg-myth text-white"], ["delete", "Delete", "text-myth"]]} />
          </Item>
        ))}
        {!reported.data?.length && <li className="text-slate-500">No reports.</li>}
      </ul>

      <h2 className="mt-10 text-xl font-extrabold">Latest on practice notes</h2>
      <ul className="mt-3 space-y-4">
        {((recent.data ?? []) as Row[]).map((c) => (
          <Item key={c.id} c={c}>
            {!c.is_author && <ReplyForm c={c} />}
            <Buttons c={c} actions={[["rejected", "Hide", "border border-slate-300"], ["delete", "Delete", "text-myth"]]} />
          </Item>
        ))}
        {!recent.error && !recent.data?.length && <li className="text-slate-500">No discussion yet.</li>}
      </ul>
    </>
  );
}
