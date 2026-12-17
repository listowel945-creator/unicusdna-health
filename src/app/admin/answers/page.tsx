import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "../AdminNav";
import { setAnswerStatus } from "../actions";

export default function AnswersPage({ searchParams }: PageProps<"/admin/answers">) {
  return <Suspense fallback={<p>Loading…</p>}><Answers searchParams={searchParams} /></Suspense>;
}

const FILTERS = [["new", "To review"], ["needs_follow_up", "Needs follow-up"], ["reviewed", "Reviewed"], ["urgent", "Urgent"], ["all", "All"]] as const;
const since30Days = () => new Date(Date.now() - 30 * 86400_000).toISOString();
type Src = { n: number; title: string; detail: string; page: number | null };

async function Answers({ searchParams }: { searchParams: PageProps<"/admin/answers">["searchParams"] }) {
  const { supabase, email } = await requireAdmin();
  const show = String((await searchParams).show ?? "new");
  let q = supabase.from("ai_answers").select("*").order("created_at", { ascending: false }).limit(100);
  if (show === "urgent") q = q.eq("urgent", true);
  else if (show !== "all") q = q.eq("status", show);
  const { data, error } = await q;
  const { data: cost } = await supabase.from("ai_answers").select("input_tokens, output_tokens").gte("created_at", since30Days());
  // Claude Opus 5.5 list price: $4 per million input tokens, $20 per million output tokens.
  const usd = (cost ?? []).reduce((s, r) => s + (r.input_tokens ?? 0) * 4e-6 + (r.output_tokens ?? 0) * 20e-6, 0);

  return (
    <>
      <AdminNav email={email} />
      <h1 className="text-3xl font-extrabold">AI answers</h1>
      <p className="mt-2 max-w-3xl text-slate-600">Every instant answer the Ask assistant gave, with the library sources it cited. Review them, note anything to correct, and follow up publicly through Questions or the content editor where needed. Last 30 days: {(cost ?? []).length} answers, about ${usd.toFixed(2)} in AI costs.</p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-4">Couldn&apos;t load answers ({error.message}). If this is new, run <code>supabase/migrations/0004_ask_assistant.sql</code> in Supabase.</p>}
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Filter">
        {FILTERS.map(([k, l]) => (
          <Link key={k} href={`/admin/answers?show=${k}`} aria-current={show === k ? "page" : undefined} className={`rounded-full px-4 py-1.5 text-sm font-bold ${show === k ? "bg-ink text-white" : "border border-slate-300 bg-white"}`}>{l}</Link>
        ))}
      </nav>
      <ul className="mt-6 space-y-4">
        {(data ?? []).map((a) => (
          <li key={a.id} className={`rounded-2xl border bg-white p-5 ${a.urgent ? "border-red-300" : "border-slate-200"}`}>
            <p className="font-mono text-xs text-slate-500">{new Date(a.created_at).toLocaleString("en-GB")} · {a.status.replace(/_/g, " ")}{a.urgent ? " · URGENT signposted" : ""}{a.model ? ` · ${a.model}` : ""}</p>
            <p className="mt-2 font-bold">Q: {a.question}</p>
            <div className="mt-2 whitespace-pre-wrap border-l-4 border-helix pl-4 text-sm text-slate-800">{a.answer}</div>
            {(a.sources as Src[])?.length > 0 && (
              <ul className="mt-2 text-xs text-slate-600">
                {(a.sources as Src[]).map((s) => <li key={s.n}>[{s.n}] {s.title}{s.page ? `, p. ${s.page}` : ""} <span className="text-slate-400">{s.detail}</span></li>)}
              </ul>
            )}
            <form action={setAnswerStatus} className="mt-3 flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={a.id} />
              <label className="grow text-sm font-bold">Your notes
                <input name="notes" defaultValue={a.admin_notes ?? ""} maxLength={5000} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-1.5" />
              </label>
              <button name="status" value="reviewed" className="rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-white">Mark reviewed</button>
              <button name="status" value="needs_follow_up" className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-bold hover:border-helix">Needs follow-up</button>
            </form>
          </li>
        ))}
        {!error && !data?.length && <li className="text-slate-500">Nothing here.</li>}
      </ul>
    </>
  );
}
