"use client";

import { useActionState } from "react";
import { submitComment, type FormState } from "@/app/actions";

export function CommentForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitComment, null);
  if (state?.ok) return <p role="status" className="rounded-2xl bg-emerald-50 p-5 font-semibold text-fact">{state.message}</p>;
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <input type="hidden" name="slug" value={slug} />
      <div className="hidden" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="cm-name" className="block text-sm font-bold">Display name</label>
          <input id="cm-name" name="display_name" required minLength={2} maxLength={60} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5" />
        </div>
        <div>
          <label htmlFor="cm-email" className="block text-sm font-bold">Email <span className="font-normal text-slate-500">(never shown)</span></label>
          <input id="cm-email" name="email" type="email" required className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5" />
        </div>
      </div>
      <div>
        <label htmlFor="cm-body" className="block text-sm font-bold">Comment</label>
        <textarea id="cm-body" name="body" required maxLength={2000} rows={4} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5" />
      </div>
      <p className="text-xs text-slate-500">Comments are checked before they appear. Please don&apos;t share personal medical details. For a health question, use <a href="/ask" className="text-helix underline">Ask a health professional</a>.</p>
      {state && !state.ok && <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-myth">{state.message}</p>}
      <button disabled={pending} className="rounded-full bg-helix px-5 py-2.5 font-bold text-white hover:bg-helix-600 disabled:opacity-60">{pending ? "Posting…" : "Post comment"}</button>
    </form>
  );
}
