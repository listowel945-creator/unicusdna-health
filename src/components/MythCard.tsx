import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import type { Myth } from "@/content/types";

const verdicts = {
  myth: { label: "Myth", Icon: XCircle, cls: "bg-red-50 text-myth border-red-200" },
  fact: { label: "Fact", Icon: CheckCircle2, cls: "bg-emerald-50 text-fact border-emerald-200" },
  "partly-true": { label: "Partly true", Icon: HelpCircle, cls: "bg-amber-50 text-amber-900 border-amber-200" },
};

export function MythCard({ myth, showSources = false }: { myth: Myth; showSources?: boolean }) {
  const v = verdicts[myth.verdict];
  return (
    <article id={myth.slug} className="flex scroll-mt-24 flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${v.cls}`}>
        <v.Icon className="h-4 w-4" aria-hidden="true" /> {v.label}
      </span>
      <h3 className="text-lg font-extrabold leading-snug">&ldquo;{myth.claim}&rdquo;</h3>
      <p className="text-slate-700">{myth.explanation}</p>
      {showSources && (
        <ul className="mt-auto space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
          {myth.references.map((r) => (
            <li key={r.url}>Source: <a href={r.url} className="text-helix underline" target="_blank" rel="noopener noreferrer">{r.label}</a></li>
          ))}
        </ul>
      )}
    </article>
  );
}
