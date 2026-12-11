"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { search, type SearchItem } from "@/lib/search";
import { SearchBox } from "./SearchBox";

export function SearchResults({ index }: { index: SearchItem[] }) {
  const q = useSearchParams().get("q") ?? "";
  const results = search(index, q);
  return (
    <>
      <div className="max-w-2xl"><SearchBox defaultValue={q} size="md" /></div>
      <div className="mt-8">
        {q ? (
          <p className="mb-4 text-slate-600" role="status">{results.length} result{results.length === 1 ? "" : "s"} for <strong className="text-ink">&ldquo;{q}&rdquo;</strong></p>
        ) : (
          <p className="text-slate-600">Try &ldquo;malaria&rdquo;, &ldquo;blood pressure&rdquo; or &ldquo;paracetamol&rdquo;.</p>
        )}
        <ul className="space-y-3">
          {results.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="block rounded-2xl border border-slate-200 bg-white p-5 hover:border-helix">
                <p className="font-mono text-[11px] uppercase tracking-wider text-helix">{r.type}{r.category ? ` · ${r.category}` : ""}</p>
                <p className="mt-1 text-lg font-extrabold">{r.title}</p>
                <p className="mt-1 line-clamp-2 text-slate-600">{r.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
        {q && !results.length && (
          <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
            Nothing yet. <Link href="/ask" className="font-bold text-helix underline">Ask a health professional</Link> and we may cover it.
          </p>
        )}
      </div>
    </>
  );
}
