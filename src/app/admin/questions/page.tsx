import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { getCategory } from "@/content/categories";
import { AdminNav } from "../AdminNav";
import { setQuestionStatus } from "../actions";

const statuses = [["new", "New"], ["in_review", "In review"], ["answered", "Answered"], ["published", "Published"], ["declined", "Declined"]];

export default function QuestionsPage({ searchParams }: PageProps<"/admin/questions">) {
  return <Suspense fallback={<p>Loading…</p>}><Questions searchParams={searchParams} /></Suspense>;
}

async function Questions({ searchParams }: { searchParams: PageProps<"/admin/questions">["searchParams"] }) {
  const { supabase, email } = await requireAdmin();
  const filter = String((await searchParams).status ?? "new");
  const { data } = await supabase.from("questions").select("*").eq("status", filter).order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <AdminNav email={email} />
      <h1 className="text-3xl font-extrabold">Ask a Pro questions</h1>
      <p className="mt-1 text-slate-600">To publish an answer, create a &ldquo;Published Q&amp;A&rdquo; in the content editor, then mark the question as Published here.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {statuses.map(([v, l]) => (
          <a key={v} href={`?status=${v}`} className={`rounded-full px-4 py-1.5 text-sm font-bold ${filter === v ? "bg-ink text-white" : "border border-slate-300 bg-white"}`}>{l}</a>
        ))}
      </div>
      <ul className="mt-6 space-y-4">
        {(data ?? []).map((q) => (
          <li key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="font-mono text-xs text-slate-500">{new Date(q.created_at).toLocaleString("en-GB")} · {getCategory(q.category)?.name ?? q.category}{q.age_range ? ` · ${q.age_range}` : ""}</p>
            <p className="mt-2 whitespace-pre-wrap">{q.question}</p>
            <form action={setQuestionStatus} className="mt-4 flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={q.id} />
              <label className="text-sm">Notes<input name="notes" defaultValue={q.admin_notes ?? ""} className="ml-2 rounded-lg border border-slate-300 px-3 py-1.5" /></label>
              <select name="status" defaultValue={q.status} className="rounded-lg border border-slate-300 px-3 py-1.5">
                {statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <button className="rounded-full bg-helix px-4 py-1.5 text-sm font-bold text-white">Save</button>
            </form>
          </li>
        ))}
        {!data?.length && <li className="text-slate-500">No questions here.</li>}
      </ul>
    </>
  );
}
