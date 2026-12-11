"use client";

import { useState } from "react";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  if (sent) return <p role="status" className="rounded-2xl bg-emerald-50 p-6 font-bold text-fact">Thanks, we&apos;ll be in touch. (Preview only: form delivery goes live in Stage 4.)</p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      {[["name", "Name", "text"], ["email", "Email", "email"]].map(([id, label, type]) => (
        <div key={id}>
          <label htmlFor={`c-${id}`} className="block font-bold">{label}</label>
          <input id={`c-${id}`} type={type} required className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" />
        </div>
      ))}
      <div>
        <label htmlFor="c-reason" className="block font-bold">Reason</label>
        <select id="c-reason" className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3">
          <option>General enquiry</option>
          <option>Become a contributor</option>
          <option>Partnerships & campaigns</option>
          <option>Report an error in our content</option>
          <option>Media</option>
        </select>
      </div>
      <div>
        <label htmlFor="c-msg" className="block font-bold">Message</label>
        <textarea id="c-msg" required rows={5} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" />
      </div>
      <p className="text-sm text-slate-600">For personal medical questions, please use <a href="/ask" className="text-helix underline">Ask a health professional</a>.</p>
      <button type="submit" className="rounded-full bg-helix px-6 py-3 font-bold text-white hover:bg-helix-600">Send message</button>
    </form>
  );
}
