import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, Download, ExternalLink } from "lucide-react";
import { Container, PageHero } from "@/components/ui";
import { getPublicLibrary, type PublicReference } from "@/lib/public-library";
import { KINDS, formatSize, kindLabel } from "@/lib/library";

export const metadata: Metadata = {
  title: "Reference library",
  description: "The clinical textbooks, guidelines and research our health professionals use, with open-access documents you can read for free.",
};

const doiHref = (v: string) => (/^https?:\/\//i.test(v) ? v : /^10\.\d+\//.test(v) ? `https://doi.org/${v}` : null);

export default function LibraryPage({ searchParams }: PageProps<"/library">) {
  return (
    <>
      <PageHero eyebrow="Library" title="Reference library" intro="The textbooks, guidelines and research papers behind our answers. Open-access documents can be read here for free; for copyrighted books we list the full citation so you can find them." />
      <Container className="py-10">
        <Suspense fallback={<p>Loading…</p>}>
          <Shelf searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function Shelf({ searchParams }: { searchParams: PageProps<"/library">["searchParams"] }) {
  const params = await searchParams;
  const q = String(params.q ?? "").trim().toLowerCase().slice(0, 100);
  const kind = String(params.kind ?? "");
  const all = await getPublicLibrary();
  const items = all.filter((r) =>
    (!kind || r.kind === kind) &&
    (!q || [r.title, r.authors, r.summary, r.edition, r.doi_url, ...(r.tags ?? [])].some((v) => v?.toLowerCase().includes(q))),
  );

  return (
    <>
      <form className="flex flex-wrap items-end gap-3" role="search">
        <label className="grow font-bold">Search the library
          <input name="q" defaultValue={q} placeholder="e.g. hypertension, malaria, DiPiro" className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-normal" />
        </label>
        <label className="font-bold">Type
          <select name="kind" defaultValue={kind} className="mt-2 block rounded-xl border border-slate-300 bg-white px-4 py-3 font-normal">
            <option value="">All types</option>
            {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <button className="rounded-full bg-helix px-6 py-3 font-bold text-white hover:bg-helix-600">Search</button>
        {(q || kind) && <Link href="/library" className="py-3 font-bold text-helix underline">Clear</Link>}
      </form>

      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {items.map((r) => <Item key={r.id} r={r} />)}
        {!items.length && <li className="text-slate-600">{all.length ? "Nothing matches that search." : "The library is being put together. Check back soon."}</li>}
      </ul>
      <p className="mt-10 max-w-3xl text-sm text-slate-600">Documents here are for general education. Copyrighted books are listed for reference only and are not available to download from this site. Questions about your own health? <Link href="/ask" className="font-bold text-helix underline">Ask a health professional</Link>.</p>
    </>
  );
}

function Item({ r }: { r: PublicReference }) {
  const link = r.doi_url ? doiHref(r.doi_url) : null;
  return (
    <li id={r.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6">
      <p className="font-mono text-[11px] uppercase tracking-wider text-helix">{kindLabel(r.kind)}{r.year ? ` · ${r.year}` : ""}</p>
      <h2 className="mt-2 text-lg font-extrabold">{r.title}</h2>
      <p className="text-sm text-slate-700">{[r.authors, r.edition ? `${r.edition} edition` : ""].filter(Boolean).join(" · ")}</p>
      {r.summary && <p className="mt-3 text-slate-800">{r.summary}</p>}
      {r.tags?.length > 0 && <p className="mt-3 flex flex-wrap gap-2">{r.tags.map((t) => <span key={t} className="rounded-full bg-cloud px-3 py-1 text-xs font-bold">#{t}</span>)}</p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {r.visibility === "public" ? (
          <>
            <a href={`/library/${r.id}/file`} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-full bg-helix px-4 py-2 text-sm font-bold text-white hover:bg-helix-600"><BookOpen className="h-4 w-4" aria-hidden="true" /> Read</a>
            <a href={`/library/${r.id}/file?download=1`} className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-bold hover:border-helix"><Download className="h-4 w-4" aria-hidden="true" /> Download{r.file_size ? ` (${formatSize(r.file_size)})` : ""}</a>
          </>
        ) : <span className="rounded-full bg-cloud px-3 py-2 text-xs font-bold text-slate-600">Citation only (copyrighted)</span>}
        {link && <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-bold hover:border-helix"><ExternalLink className="h-4 w-4" aria-hidden="true" /> Publisher / DOI</a>}
      </div>
    </li>
  );
}
