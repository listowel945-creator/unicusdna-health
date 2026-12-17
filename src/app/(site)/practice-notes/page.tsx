import type { Metadata } from "next";
import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { Container, PageHero, SampleNotice } from "@/components/ui";
import { PracticeNotice } from "@/components/PracticeNotice";
import { getPracticeNotes } from "@/lib/cms";
import { getCategory } from "@/content/categories";
import { formatDate } from "@/lib/site";

export const metadata: Metadata = {
  title: "Practice notes",
  description: "Anonymised reflections from a practising pharmacist, with an open discussion for readers and health professionals.",
};

export default async function PracticeNotesPage() {
  const notes = await getPracticeNotes();
  return (
    <>
      <PageHero
        eyebrow="From practice"
        title="Practice notes"
        intro="Real lessons from the pharmacy counter, with every identifying detail changed. Read, reflect and join the conversation."
      />
      <Container className="max-w-4xl py-10">
        <SampleNotice className="mb-6" />
        <PracticeNotice />
        <ul className="mt-8 space-y-4">
          {notes.map((n) => (
            <li key={n.slug}>
              <Link href={`/practice-notes/${n.slug}`} className="block rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-helix hover:shadow-sm">
                <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
                  {[n.setting, getCategory(n.category)?.name, formatDate(n.publishedAt)].filter(Boolean).join(" · ")}
                </p>
                <h2 className="mt-2 text-xl font-extrabold tracking-tight">{n.title}</h2>
                <p className="mt-2 text-slate-700">{n.summary}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-helix">
                  <MessagesSquare className="h-4 w-4" aria-hidden="true" /> {n.discussionOpen ? "Read and discuss" : "Read"}
                </p>
              </Link>
            </li>
          ))}
          {!notes.length && <li className="text-slate-600">The first practice notes are on the way.</li>}
        </ul>
      </Container>
    </>
  );
}
