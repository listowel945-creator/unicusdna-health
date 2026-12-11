"use client";

import { useState } from "react";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <p role="status" className="rounded-xl bg-white/10 px-4 py-3 text-sm text-white">
        Thanks! You&apos;re on the list. (Preview only: sign-ups go live in Stage 4.)
      </p>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
      className={`flex w-full flex-col gap-2 ${compact ? "" : "sm:flex-row"}`}
    >
      <label htmlFor={compact ? "nl-email-c" : "nl-email"} className="sr-only">Email address</label>
      <input
        id={compact ? "nl-email-c" : "nl-email"}
        type="email"
        required
        placeholder="Your email address"
        className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-white placeholder:text-white/60 focus:border-pulse focus:outline-none"
      />
      <button type="submit" className="rounded-full bg-glow px-6 py-3 font-bold text-ink hover:brightness-105">
        Subscribe
      </button>
    </form>
  );
}
