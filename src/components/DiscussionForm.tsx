"use client";

import { useActionState, useState } from "react";
import { submitDiscussionComment, type FormState } from "@/app/actions";

export function DiscussionForm({ slug, parentId, compact = false }: { slug: string; parentId?: string; compact?: boolean }) {
  const [open, setOpen] = useState(!compact);
  const [state, action, pending] = useActionState<FormState, FormData>(submitDiscussionComment, null);
  if (state?.ok) return <p role="status" className="rounded-2xl bg-emerald-50 p-4 font-semibold text-fact">{state.message}</p>;
  if (!open) {
    return <button type="button" onClick={() => setOpen(true)} className="text-sm font-bold text-helix hover:underline">Reply</button>;
  }
  const id = parentId ? `r-${parentId.slice(0, 8)}` : "top";
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <input type="hidden" name="slug" value={slug} />
      {parentId && <input type="hidden" name="parent_id" value={parentId} />}
      <div className="hidden" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="block text-sm font-bold">Display name</label>
          <input id={`${id}-name`} name="display_name" required minLength={2} maxLength={60} autoComplete="nickname" className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5" />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="block text-sm font-bold">Email <span className="font-normal text-slate-500">(never shown)</span></label>
          <input id={`${id}-email`} name="email" type="email" required className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5" />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-body`} className="block text-sm font-bold">{parentId ? "Your reply" : "Join the discussion"}</label>
        <textarea id={`${id}-body`} name="body" required maxLength={2000} rows={compact ? 3 : 4} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5" />
      </div>
      <label className="flex gap-2 text-sm text-slate-700">
        <input type="checkbox" name="confirm" required className="mt-1" />
        <span>My comment doesn&apos;t include names, dates, places or other details that could identify me, a patient or anyone else.</span>
      </label>
      <p className="text-xs text-slate-500">
        Comments appear straight away and are reviewed by the pharmacist. This is a discussion, not personal medical advice: for your own health, speak to your pharmacist, doctor or nurse, or use{" "}
        <a href="/ask" className="text-helix underline">Ask a health professional</a>.
      </p>
      {state && !state.ok && <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-myth">{state.message}</p>}
      <div className="flex items-center gap-3">
        <button disabled={pending} className="rounded-full bg-helix px-5 py-2.5 font-bold text-white hover:bg-helix-600 disabled:opacity-60">{pending ? "Posting…" : parentId ? "Post reply" : "Post comment"}</button>
        {compact && <button type="button" onClick={() => setOpen(false)} className="text-sm font-bold text-slate-600 hover:underline">Cancel</button>}
      </div>
    </form>
  );
}
