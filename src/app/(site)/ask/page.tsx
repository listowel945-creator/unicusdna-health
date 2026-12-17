import type { Metadata } from "next";
import { Siren } from "lucide-react";
import { Container, PageHero, SampleNotice } from "@/components/ui";
import { AskForm } from "@/components/AskForm";
import { AskAssistant } from "@/components/AskAssistant";
import { assistantConfigured } from "@/lib/assistant";

// Instant answers search the library and call the AI, which can take up to a minute.
export const maxDuration = 60;
import { getQandA } from "@/lib/cms";
import { getCategory } from "@/content/categories";

export const metadata: Metadata = { title: "Ask a health professional", description: "Send an anonymous health question to our professionals." };

export default async function AskPage() {
  const qanda = await getQandA();
  return (
    <>
      <PageHero eyebrow="Ask a pro" title="Ask a health professional" intro="Send your question anonymously. Our professionals answer selected questions publicly, so everyone with the same worry benefits." />
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <div role="note" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
            <Siren className="mt-0.5 h-6 w-6 shrink-0 text-myth" aria-hidden="true" />
            <div>
              <p className="font-extrabold text-myth">Is it urgent?</p>
              <p className="text-sm text-slate-800">Do not use this form for emergencies. If you have chest pain, difficulty breathing, heavy bleeding, fits, signs of stroke or thoughts of harming yourself, call <strong>112</strong> or go to the nearest hospital now.</p>
            </div>
          </div>
          {assistantConfigured && <AskAssistant />}
          <AskForm />
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Answers are general education, not a diagnosis or prescription.</li>
            <li>We never publish names or details that could identify you.</li>
            <li>Questions about mental health include links to support services.</li>
          </ul>
        </div>
        <section aria-labelledby="answered">
          <h2 id="answered" className="mb-4 text-2xl font-extrabold tracking-tight">Recently answered</h2>
          <SampleNotice className="mb-4" />
          <div className="space-y-4">
            {qanda.map((q) => {
              const by = q.answeredBy;
              return (
                <article key={q.slug} id={q.slug} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-helix">{getCategory(q.category)?.name}</p>
                  <h3 className="mt-2 text-lg font-extrabold">{q.question}</h3>
                  <p className="text-xs text-slate-500">Asked by: {q.askedBy}</p>
                  <div className="mt-3 space-y-2 border-l-4 border-helix pl-4 text-slate-800">
                    {q.answer.map((p) => <p key={p}>{p}</p>)}
                  </div>
                  <p className="mt-3 text-sm font-semibold">Answered by {by?.name}{by?.credentials ? `, ${by.credentials}` : ""}</p>
                </article>
              );
            })}
          </div>
        </section>
      </Container>
    </>
  );
}
