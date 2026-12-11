import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function SectionHeading({ eyebrow, title, href, linkLabel = "See all" }: { eyebrow?: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 font-mono text-xs font-semibold uppercase tracking-widest text-helix">{eyebrow}</p>}
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-helix hover:underline">
          {linkLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: ReactNode }) {
  return (
    <section className="dna-grid bg-ink text-white">
      <Container className="py-12 sm:py-16">
        {eyebrow && <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-widest text-pulse">{eyebrow}</p>}
        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg text-white/80">{intro}</p>}
        {children}
      </Container>
    </section>
  );
}

export function SampleNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`rounded-xl border border-glow/40 bg-glow/10 px-4 py-3 text-sm text-ink ${className}`}>
      <strong>Preview content.</strong> Sample text for layout only. It is awaiting clinical review and must not be published as-is.
    </p>
  );
}
