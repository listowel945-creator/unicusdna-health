"use client";

import { useActionState } from "react";
import { Siren, Sparkles } from "lucide-react";
import { askAssistant, type AskAiState } from "@/app/actions";

export function AskAssistant() {
  const [state, action, pending] = useActionState<AskAiState, FormData>(askAssistant, null);
  return (
    <section aria-labelledby="instant" className="rounded-2xl border border-violet-200 bg-white p-6">
      <h2 id="instant" className="flex items-center gap-2 text-xl font-extrabold"><Sparkles className="h-5 w-5 text-helix" aria-hidden="true" /> Get an instant answer</h2>
      <p className="mt-1 text-sm text-slate-600">Our assistant answers from the clinical references our pharmacist has chosen. It gives general information only, and every answer is reviewed by our pharmacist afterwards.</p>
      <form action={action} className="mt-4 space-y-3">
        <div className="hidden" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label htmlFor="ai-question" className="block font-bold">Your question</label>
        <textarea id="ai-question" name="question" required minLength={10} maxLength={1000} rows={3} defaultValue={state?.question ?? ""} placeholder="e.g. Can I take ibuprofen if I have high blood pressure?" className="w-full rounded-xl border border-slate-300 px-4 py-3" />
        <p className="text-xs text-slate-500">Don&apos;t include your name or details that could identify you.</p>
        <button disabled={pending} className="rounded-full bg-helix px-6 py-3 font-bold text-white hover:bg-helix-600 disabled:opacity-60">{pending ? "Looking it up… (up to a minute)" : "Get answer"}</button>
      </form>
      {state?.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-myth">{state.error}</p>}
      {state?.answer && (
        <div role="status" className="mt-5 space-y-3">
          {state.urgent && (
            <p className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-4 font-bold text-myth"><Siren className="h-5 w-5 shrink-0" aria-hidden="true" /> If this is happening now, call 112 or go to the nearest hospital.</p>
          )}
          <div className="space-y-2 border-l-4 border-helix pl-4 text-slate-800">
            {state.answer.split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
          </div>
          {!!state.sources?.length && (
            <div className="text-sm">
              <p className="font-bold">Sources</p>
              <ul className="mt-1 space-y-0.5 text-slate-600">
                {state.sources.map((s) => <li key={s.n}>[{s.n}] {s.title}{s.page ? `, p. ${s.page}` : ""} <span className="text-slate-400">{s.detail}</span></li>)}
              </ul>
            </div>
          )}
          <p className="text-sm text-slate-600">Still unsure? Send your question to our pharmacist below for a personal reply.</p>
        </div>
      )}
    </section>
  );
}
