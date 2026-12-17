import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { KINDS, formatSize, kindLabel } from "@/lib/library";
import { AdminNav } from "../AdminNav";
import { UploadForm } from "./UploadForm";
import { deleteLibraryItem } from "./actions";

export default function LibraryPage({ searchParams }: PageProps<"/admin/library">) {
  return <Suspense fallback={<p>Loading…</p>}><Library searchParams={searchParams} /></Suspense>;
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
const doiHref = (v: string) => (/^https?:\/\//i.test(v) ? v : /^10\.\d+\//.test(v) ? `https://doi.org/${v}` : null);

async function Library({ searchParams }: { searchParams: PageProps<"/admin/library">["searchParams"] }) {
  const { supabase, email } = await requireAdmin();
  const params = await searchParams;
  // Strip characters that have meaning in the database's filter syntax.
  const q = one(params.q).replace(/[,()%*\\]/g, " ").slice(0, 100).trim();
  const kind = one(params.kind);
  const tag = one(params.tag).toLowerCase();

  let query = supabase.from("reference_items").select("*").order("created_at", { ascending: false }).limit(200);
  if (q) query = query.or(["title", "authors", "notes", "edition", "doi_url"].map((c) => `${c}.ilike.%${q}%`).join(","));
  if (KINDS.some(([k]) => k === kind)) query = query.eq("kind", kind);
  if (tag) query = query.contains("tags", [tag]);
  const { data, error } = await query;
  const setupNeeded = error && /reference_items/.test(error.message);

  return (
    <>
      <AdminNav email={email} />
      <h1 className="text-3xl font-extrabold">Reference library</h1>
      <p className="mt-2 max-w-3xl text-slate-600">Your private shelf of clinical books, articles, guidelines and research papers. Files are stored in a private bucket and only open for signed-in admins through links that expire after five minutes. Nothing here appears on the public site.</p>

      {setupNeeded && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-4">The library isn&apos;t set up in the database yet. Run <code>supabase/migrations/0003_reference_library.sql</code> in Supabase → SQL Editor, then reload this page.</p>}
      {error && !setupNeeded && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4">Couldn&apos;t load the library ({error.message}).</p>}

      <details className="mt-6 rounded-2xl border border-slate-200 bg-white p-6" open={!data?.length && !q && !kind && !tag}>
        <summary className="cursor-pointer text-lg font-extrabold">Add a reference</summary>
        <div className="mt-4"><UploadForm /></div>
      </details>

      <form className="mt-8 flex flex-wrap items-end gap-3" role="search">
        <label className="grow text-sm font-bold">Search title, authors, notes or DOI
          <input name="q" defaultValue={q} placeholder="e.g. DiPiro, heart failure" className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2" />
        </label>
        <label className="text-sm font-bold">Type
          <select name="kind" defaultValue={kind} className="mt-1 block rounded-xl border border-slate-300 bg-white px-3 py-2">
            <option value="">All types</option>
            {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        {tag && <input type="hidden" name="tag" value={tag} />}
        <button className="rounded-full bg-ink px-5 py-2.5 font-bold text-white">Search</button>
        {(q || kind || tag) && <Link href="/admin/library" className="py-2.5 text-sm font-bold text-helix underline">Clear</Link>}
      </form>
      {tag && <p className="mt-3 text-sm">Showing tag <strong>#{tag}</strong></p>}

      <ul className="mt-6 space-y-4">
        {(data ?? []).map((r) => {
          const link = r.doi_url ? doiHref(r.doi_url) : null;
          return (
            <li key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="font-mono text-xs text-slate-500">{kindLabel(r.kind)}{r.edition ? ` · ${r.edition} ed.` : ""}{r.year ? ` · ${r.year}` : ""} · {formatSize(r.file_size)} · added {new Date(r.created_at).toLocaleDateString("en-GB")}</p>
              <h2 className="mt-1 text-lg font-extrabold">{r.title}</h2>
              {r.authors && <p className="text-slate-700">{r.authors}</p>}
              {r.doi_url && <p className="mt-1 text-sm">{link ? <a href={link} target="_blank" rel="noopener noreferrer" className="break-all text-helix underline">{r.doi_url}</a> : r.doi_url}</p>}
              {r.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{r.notes}</p>}
              {r.tags?.length > 0 && (
                <p className="mt-2 flex flex-wrap gap-2">
                  {r.tags.map((t: string) => <Link key={t} href={`/admin/library?tag=${encodeURIComponent(t)}`} className="rounded-full bg-cloud px-3 py-1 text-xs font-bold hover:text-helix">#{t}</Link>)}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a href={`/admin/library/${r.id}/file`} target="_blank" rel="noopener" className="rounded-full bg-helix px-4 py-1.5 text-sm font-bold text-white hover:bg-helix-600">Open</a>
                <a href={`/admin/library/${r.id}/file?download=1`} className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-bold hover:border-helix">Download</a>
                <details className="ml-auto">
                  <summary className="cursor-pointer rounded-full px-3 py-1.5 text-sm font-bold text-myth hover:underline">Delete</summary>
                  <form action={deleteLibraryItem} className="mt-2 flex items-center gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <span className="text-sm">Delete the file and its entry for good?</span>
                    <button className="rounded-full bg-myth px-4 py-1.5 text-sm font-bold text-white">Yes, delete</button>
                  </form>
                </details>
              </div>
            </li>
          );
        })}
        {!error && !data?.length && <li className="text-slate-500">{q || kind || tag ? "Nothing matches that search." : "No references yet. Add your first one above."}</li>}
      </ul>
    </>
  );
}
