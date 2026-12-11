import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, Siren, Stethoscope } from "lucide-react";
import { Container, SampleNotice } from "@/components/ui";
import { MedicalDisclaimer, ReviewBox } from "@/components/ReviewBox";
import { ShareBar } from "@/components/ShareBar";
import { getMedicine, getMedicines } from "@/lib/cms";

export async function generateStaticParams() {
  const all = await getMedicines();
  return all.length ? all.map((m) => ({ slug: m.slug })) : [{ slug: "coming-soon" }];
}

export async function generateMetadata({ params }: PageProps<"/medicines/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = await getMedicine(slug);
  return m ? { title: `${m.name}: how to take it safely`, description: m.usedFor } : {};
}

function Panel({ title, items, Icon, tone }: { title: string; items: string[]; Icon: typeof CheckCircle2; tone: string }) {
  return (
    <section className={`rounded-2xl border p-6 ${tone}`}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold"><Icon className="h-5 w-5" aria-hidden="true" /> {title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-800">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </section>
  );
}

export default async function MedicinePage({ params }: PageProps<"/medicines/[slug]">) {
  const { slug } = await params;
  const m = await getMedicine(slug);
  if (!m) notFound();
  return (
    <>
      <header className="dna-grid bg-ink text-white">
        <Container className="max-w-4xl py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-white/70"><Link href="/medicines" className="hover:text-pulse">Medicine guides</Link></nav>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{m.name}</h1>
          <p className="mt-2 font-mono text-sm text-pulse">{m.alsoKnownAs}</p>
          <p className="mt-4 text-lg text-white/80"><strong className="text-white">Used for:</strong> {m.usedFor}</p>
        </Container>
      </header>
      <Container className="max-w-4xl space-y-6 py-10">
        <SampleNotice />
        <ReviewBox review={m.review} author={m.author} />
        <div className="grid gap-6 md:grid-cols-2">
          <Panel title="How to take it" items={m.howToTake} Icon={CheckCircle2} tone="border-helix/30 bg-helix-50" />
          <Panel title="Possible side effects" items={m.sideEffects} Icon={Stethoscope} tone="border-slate-200 bg-white" />
          <Panel title="Cautions" items={m.cautions} Icon={AlertTriangle} tone="border-amber-300 bg-amber-50" />
          <Panel title="Get help if" items={m.seekHelp} Icon={Siren} tone="border-red-200 bg-red-50" />
        </div>
        <section>
          <h2 className="text-lg font-extrabold">References</h2>
          <ol className="mt-2 list-decimal pl-6 text-sm">{m.references.map((r) => <li key={r.url}><a href={r.url} className="text-helix underline" target="_blank" rel="noopener noreferrer">{r.label}</a></li>)}</ol>
        </section>
        <ShareBar title={m.name} slug={`medicine:${m.slug}`} />
        <MedicalDisclaimer />
      </Container>
    </>
  );
}
