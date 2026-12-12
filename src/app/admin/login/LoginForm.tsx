"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, null);
  const params = useSearchParams();
  const notAdmin = params.get("error") === "not-admin";
  const signedInAs = params.get("as");
  const detail = params.get("detail");
  return (
    <form action={action} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      {notAdmin && (
        <div role="alert" className="space-y-2 rounded-xl bg-amber-50 p-3 text-sm">
          {detail ? (
            <p>Signed in, but the admin check couldn&apos;t run. Database message: <code className="break-all">{detail}</code></p>
          ) : (
            <p>This account isn&apos;t on the admin list. Add your email to the <code>admins</code> table (see SETUP.md).</p>
          )}
          {signedInAs && <p>Signed in as: <code className="break-all">&quot;{signedInAs}&quot;</code></p>}
        </div>
      )}
      <div>
        <label htmlFor="email" className="block font-bold">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" />
      </div>
      <div>
        <label htmlFor="password" className="block font-bold">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" />
      </div>
      {state?.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-myth">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-helix py-3 font-bold text-white hover:bg-helix-600 disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
