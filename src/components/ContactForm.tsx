"use client";

import { useActionState } from "react";
import { submitContact, type FormState } from "@/app/actions";

export function ContactForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(submitContact, null);
  if (state?.ok) return <p role="status" className="rounded-2xl bg-emerald-50 p-6 font-bold text-fact">{state.message}</p>;
  return (
    <form action={action} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="hidden" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {[["name", "Name", "text"], ["email", "Email", "email"]].map(([id, label, type]) => (
        <div key={id}>
          <label htmlFor={`c-${id}`} className="block font-bold">{label}</label>
          <input id={`c-${id}`} name={id} type={type} required className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" />
        </div>
      ))}
      <div>
        <label htmlFor="c-reason" className="block font-bold">Reason</label>
        <select id="c-reason" name="reason" className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3">
          <option>General enquiry</option>
          <option>Become a contributor</option>
          <option>Partnerships & campaigns</option>
          <option>Report an error in our content</option>
          <option>Media</option>
        </select>
      </div>
      <div>
        <label htmlFor="c-msg" className="block font-bold">Message</label>
        <textarea id="c-msg" name="message" required rows={5} maxLength={4000} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" />
      </div>
      <p className="text-sm text-slate-600">For personal medical questions, please use <a href="/ask" className="text-helix underline">Ask a health professional</a>.</p>
      {state && !state.ok && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-myth">{state.message}</p>}
      <button type="submit" disabled={pending} className="rounded-full bg-helix px-6 py-3 font-bold text-white hover:bg-helix-600 disabled:opacity-60">{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
