"use client";

import { useActionState } from "react";
import { signOut, verifyCode, type LoginState } from "../../actions";

export function VerifyForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(verifyCode, null);
  return (
    <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="code" className="block font-bold">6-digit code</label>
          <input id="code" name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} autoFocus
            aria-describedby={state?.error ? "code-error" : undefined}
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-center font-mono text-2xl tracking-[0.4em]" />
        </div>
        {state?.error && <p id="code-error" role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-myth">{state.error}</p>}
        <button disabled={pending} className="w-full rounded-full bg-helix py-3 font-bold text-white hover:bg-helix-600 disabled:opacity-60">{pending ? "Checking…" : "Continue"}</button>
      </form>
      <form action={signOut}><button className="w-full py-2 text-sm font-bold text-slate-600 hover:underline">Cancel and sign out</button></form>
      <p className="text-xs text-slate-500">Lost your phone? In Supabase → Authentication → Users, open your user and remove the authenticator factor, then sign in with just your password and set it up again.</p>
    </div>
  );
}
