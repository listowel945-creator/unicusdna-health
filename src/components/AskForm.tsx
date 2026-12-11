"use client";

import { useActionState } from "react";
import { categories } from "@/content/categories";
import { submitQuestion, type FormState } from "@/app/actions";

export function AskForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(submitQuestion, null);
  if (state?.ok) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <p className="font-extrabold text-fact">Question received</p>
        <p className="mt-1 text-sm text-slate-700">{state.message}</p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="hidden" aria-hidden="true">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div>
        <label htmlFor="ask-topic" className="block font-bold">Topic</label>
        <select id="ask-topic" name="category" required className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3">
          <option value="">Choose a topic</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="ask-question" className="block font-bold">Your question</label>
        <p id="ask-hint" className="text-sm text-slate-600">Please don&apos;t include your name, phone number or other details that could identify you.</p>
        <textarea id="ask-question" name="question" aria-describedby="ask-hint" required minLength={15} maxLength={1000} rows={5} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" />
      </div>
      <div>
        <label htmlFor="ask-age" className="block font-bold">Age range <span className="font-normal text-slate-500">(optional)</span></label>
        <select id="ask-age" name="age_range" className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3">
          <option value="">Prefer not to say</option>
          {["Under 18", "18–24", "25–39", "40–59", "60+"].map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 accent-helix" />
        <span>I understand this is not a personal consultation, my question may be published anonymously, and I have read the <a href="/privacy" className="text-helix underline">privacy notice</a>.</span>
      </label>
      {state && !state.ok && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-myth">{state.message}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-full bg-helix px-6 py-3 font-bold text-white hover:bg-helix-600 disabled:opacity-60 sm:w-auto">
        {pending ? "Sending…" : "Send question"}
      </button>
    </form>
  );
}
