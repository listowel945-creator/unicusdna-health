import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lightbulb } from "lucide-react";
import { Container, SampleNotice } from "@/components/ui";
import { BlockView } from "@/components/BlockView";
import { PracticeNotice } from "@/components/PracticeNotice";
import { ShareBar } from "@/components/ShareBar";
import { Discussion } from "@/components/Discussion";
import { getPracticeNote, getPracticeNotes } from "@/lib/cms";
import { getCategory } from "@/content/categories";
import { formatDate } from "@/lib/site";

export async function generateStaticParams() {
  const all = await getPracticeNotes();
  return all.length ? all.map((n) => ({ slug: n.slug })) : [{ slug: "coming-soon" }];
}

export async function generateMetadata({ params }: PageProps<"/practice-notes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const n = await getPracticeNote(slug);
  if (!n) return {};
  return { title: n.title, description: n.summary, openGraph: { title: n.title, description: n.summary, type: "article" } };
}

export default async function PracticeNotePage({ params }: PageProps<"/practice-notes/[slug]">) {
  const { slug } = await params;
  const note = await getPracticeNote(slug);
  if (!note) notFound();
  const cat = getCategory(note.category);

  return (
    <article>
      <header className="dna-grid bg-ink text-white">
        <Container className="max-w-4xl py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-white/70">
            <Link href="/practice-notes" className="hover:text-pulse">Practice notes</Link>
            {cat && <> <span aria-hidden="true">/</span> <Link href={`/topics/${cat.slug}`} className="text-pulse hover:underline">{cat.name}</Link></>}
          </nav>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{note.title}</h1>
          <p className="mt-4 text-lg text-white/80">{note.summary}</p>
          <p className="mt-4 font-mono text-xs uppercase tracking-widest text-white/60">
            {[note.author?.name, note.setting, formatDate(note.publishedAt)].filter(Boolean).join(" · ")}
          </p>
        </Container>
      </header>

      <Container className="max-w-4xl">
        <div className="mt-8 space-y-6">
          <SampleNotice />
          <PracticeNotice />
          <ShareBar title={note.title} slug={note.slug} saveable={false} />
        </div>

        <div className="mx-auto mt-10 max-w-2xl space-y-5 font-serif text-[1.15rem] leading-[1.75] text-slate-800">
          {note.body.map((b, i) => <BlockView key={i} block={b} />)}
        </div>

        {note.keyLearning && (
          <aside className="mx-auto mt-10 flex max-w-2xl gap-3 rounded-2xl border border-glow/50 bg-glow/10 p-5">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <h2 className="font-extrabold text-ink">Key learning</h2>
              <p className="mt-1 whitespace-pre-wrap text-slate-800">{note.keyLearning}</p>
            </div>
          </aside>
        )}

        <div className="mx-auto mt-12 max-w-2xl">
          <Discussion slug={note.slug} open={note.discussionOpen} />
        </div>
      </Container>
    </article>
  );
}
