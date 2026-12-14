"use client";

import Link from "next/link";

// Shown instead of the browser's blank "This page couldn't load" when an admin page fails.
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-extrabold">Something went wrong</h1>
      <p className="mt-2 text-sm text-slate-600">
        This often happens when the site was updated while the page was open. Reload and try again.
      </p>
      <div className="mt-4 flex gap-3">
        <button onClick={() => reset()} className="rounded-full bg-helix px-4 py-2 text-sm font-bold text-white">Try again</button>
        <Link href="/admin/login" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold">Back to sign in</Link>
      </div>
      <p className="mt-4 break-all font-mono text-xs text-slate-500">
        {error.message}
        {error.digest ? ` (ref ${error.digest})` : ""}
      </p>
    </div>
  );
}
