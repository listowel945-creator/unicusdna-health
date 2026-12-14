import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "../AdminNav";
import { removeFactor } from "../actions";
import { EnrolForm } from "./EnrolForm";

export default function SecurityPage({ searchParams }: PageProps<"/admin/security">) {
  return <Suspense fallback={<p>Loading…</p>}><Security searchParams={searchParams} /></Suspense>;
}

async function Security({ searchParams }: { searchParams: PageProps<"/admin/security">["searchParams"] }) {
  const { supabase, email } = await requireAdmin();
  const params = await searchParams;
  const { data } = await supabase.auth.mfa.listFactors();
  const factors = data?.totp ?? [];
  return (
    <>
      <AdminNav email={email} />
      <h1 className="text-3xl font-extrabold">Two-step sign-in</h1>
      <p className="mt-1 max-w-2xl text-slate-600">After your password, the site also asks for a 6-digit code from an app on your phone. Someone who learns your password still can&apos;t get in.</p>
      {params.removed && <p className="mt-4 rounded-xl bg-amber-50 p-4">Two-step sign-in has been switched off. You can set it up again below.</p>}
      {factors.length ? (
        <div className="mt-6 max-w-xl rounded-2xl border border-slate-200 bg-white p-6">
          <p className="font-bold text-fact">✓ Two-step sign-in is on.</p>
          <ul className="mt-3 space-y-3">
            {factors.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span>{f.friendly_name ?? "Authenticator app"} · added {new Date(f.created_at).toLocaleDateString("en-GB")}</span>
                <form action={removeFactor}>
                  <input type="hidden" name="factorId" value={f.id} />
                  <button className="rounded-full border border-slate-300 px-4 py-1.5 font-bold text-myth">Switch off</button>
                </form>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-slate-500">If you lose your phone: in Supabase → Authentication → Users, open your user and remove the factor there, then set it up again here.</p>
        </div>
      ) : (
        <EnrolForm />
      )}
    </>
  );
}
