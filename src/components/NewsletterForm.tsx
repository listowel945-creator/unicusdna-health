"use client";

import { useActionState } from "react";
import { subscribe, type FormState } from "@/app/actions";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, null);
  if (state?.ok) {
    return <p role="status" className="rounded-xl bg-white/10 px-4 py-3 text-sm text-white">{state.message}</p>;
  }
  const id = compact ? "nl-email-c" : "nl-email";
  return (
    <form action={action} className={`flex w-full flex-col gap-2 ${compact ? "" : "sm:flex-row"}`}>
      <input type="hidden" name="source" value={compact ? "footer" : "home"} />
      <div className="hidden" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label htmlFor={id} className="sr-only">Email address</label>
      <input
        id={id}
        name="email"
        type="email"
        required
        placeholder="Your email address"
        className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-white placeholder:text-white/60 focus:border-pulse focus:outline-none"
      />
      <button type="submit" disabled={pending} className="rounded-full bg-glow px-6 py-3 font-bold text-ink hover:brightness-105 disabled:opacity-60">
        {pending ? "…" : "Subscribe"}
      </button>
      {state && !state.ok && <p role="alert" className="text-sm font-semibold text-glow">{state.message}</p>}
    </form>
  );
}
