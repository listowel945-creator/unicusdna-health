"use client";

import { useActionState } from "react";
import { enrolStep, type EnrolState } from "../actions";

export function EnrolForm() {
  const [state, action, pending] = useActionState<EnrolState, FormData>(enrolStep, null);

  if (state?.done) {
    return <p role="status" className="mt-6 max-w-xl rounded-2xl bg-emerald-50 p-6 font-bold text-fact">✓ Two-step sign-in is on. Next time you sign in, the site will ask for a code from your app.</p>;
  }

  return (
    <form action={action} className="mt-6 max-w-xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      {!state?.factorId ? (
        <>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            <li>Install an authenticator app on your phone: Google Authenticator, Microsoft Authenticator or 1Password all work.</li>
            <li>Press the button below to get a QR code.</li>
          </ol>
          {state?.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-myth">{state.error}</p>}
          <button disabled={pending} className="rounded-full bg-helix px-6 py-3 font-bold text-white hover:bg-helix-600 disabled:opacity-60">{pending ? "Preparing…" : "Set up authenticator app"}</button>
        </>
      ) : (
        <>
          <p className="text-sm"><strong>Step 1.</strong> In the app, tap <em>Add</em> or <em>+</em>, then scan this QR code.</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG data from Supabase */}
          <img src={state.qr} alt="QR code to add UnicusDNA admin to your authenticator app" width={192} height={192} className="rounded-xl border border-slate-200 bg-white p-2" />
          <details className="text-sm">
            <summary className="cursor-pointer font-bold">Can&apos;t scan? Type this key instead</summary>
            <code className="mt-2 block break-all rounded-lg bg-slate-100 p-3 font-mono">{state.secret}</code>
          </details>
          <div>
            <label htmlFor="code" className="block text-sm"><strong>Step 2.</strong> Type the 6-digit code the app now shows</label>
            <input id="code" name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7}
              aria-describedby={state.error ? "enrol-error" : undefined}
              className="mt-2 w-48 rounded-xl border border-slate-300 px-4 py-3 text-center font-mono text-2xl tracking-[0.3em]" />
          </div>
          {state.error && <p id="enrol-error" role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-myth">{state.error}</p>}
          <button disabled={pending} className="rounded-full bg-helix px-6 py-3 font-bold text-white hover:bg-helix-600 disabled:opacity-60">{pending ? "Checking…" : "Switch on two-step sign-in"}</button>
        </>
      )}
    </form>
  );
}
