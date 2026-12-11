"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readBookmarks } from "./ShareBar";
import { articles } from "@/content/articles";
import { medicines } from "@/content/medicines";

export function SavedList() {
  const [ids, setIds] = useState<string[] | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setIds(readBookmarks()), []);
  if (ids === null) return null;
  const items = ids
    .map((id) => {
      if (id.startsWith("medicine:")) {
        const m = medicines.find((x) => `medicine:${x.slug}` === id);
        return m && { href: `/medicines/${m.slug}`, title: m.name, kind: "Medicine guide" };
      }
      const a = articles.find((x) => x.slug === id);
      return a && { href: `/articles/${a.slug}`, title: a.title, kind: "Article" };
    })
    .filter(Boolean) as { href: string; title: string; kind: string }[];
  if (!items.length) return <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-600">Nothing saved yet. Tap <strong>Save</strong> on any article to keep it here.</p>;
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.href}>
          <Link href={i.href} className="block rounded-2xl border border-slate-200 bg-white p-5 hover:border-helix">
            <p className="font-mono text-[11px] uppercase tracking-wider text-helix">{i.kind}</p>
            <p className="mt-1 font-extrabold">{i.title}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
