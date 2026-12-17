"use client";

import { useActionState, useState } from "react";
import { Flag } from "lucide-react";
import { reportComment, type FormState } from "@/app/actions";

const reasons = ["Could identify someone", "Unsafe health advice", "Abusive or offensive", "Spam or advertising", "Other"];

export function ReportButton({ id, slug }: { id: string; slug: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<FormState, FormData>(reportComment, null);
  if (state?.ok) return <span role="status" className="text-xs font-semibold text-slate-500">{state.message}</span>;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-myth">
        <Flag className="h-3.5 w-3.5" aria-hidden="true" /> Report
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-2 text-xs">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="slug" value={slug} />
      <label className="sr-only" htmlFor={`rep-${id}`}>Reason</label>
      <select id={`rep-${id}`} name="reason" className="rounded-lg border border-slate-300 px-2 py-1">
        {reasons.map((r) => <option key={r}>{r}</option>)}
      </select>
      <button disabled={pending} className="rounded-full bg-myth px-3 py-1 font-bold text-white disabled:opacity-60">{pending ? "Sending…" : "Report"}</button>
      <button type="button" onClick={() => setOpen(false)} className="font-semibold text-slate-500 hover:underline">Cancel</button>
      {state && !state.ok && <span role="alert" className="font-semibold text-myth">{state.message}</span>}
    </form>
  );
}
