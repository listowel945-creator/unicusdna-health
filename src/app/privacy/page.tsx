import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy notice" };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy notice" intro="Draft wording. To be completed after registration with Ghana's Data Protection Commission and checked by a legal adviser." />
      <Container className="max-w-3xl space-y-6 py-10 leading-relaxed text-slate-800">
        <section><h2 className="text-xl font-extrabold">Who we are</h2><p className="mt-2">unicusdna is a health education platform. We process personal data in line with Ghana&apos;s Data Protection Act, 2012 (Act 843) and, where applicable, UK GDPR.</p></section>
        <section><h2 className="text-xl font-extrabold">What we collect</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li><strong>Newsletter:</strong> your email address only.</li>
            <li><strong>Ask a health professional:</strong> your question, topic and optional age range. We ask you not to include identifying details.</li>
            <li><strong>Comments:</strong> a display name and email (the email is never shown).</li>
            <li><strong>Analytics:</strong> privacy-friendly, aggregated page statistics.</li>
          </ul></section>
        <section><h2 className="text-xl font-extrabold">Health information</h2><p className="mt-2">Questions may contain health information, which is sensitive. We store it securely, limit who can access it, never sell it and delete it when it is no longer needed.</p></section>
        <section><h2 className="text-xl font-extrabold">Your rights</h2><p className="mt-2">You can ask to see, correct or delete your data, or unsubscribe at any time. Contact details will be added before launch.</p></section>
      </Container>
    </>
  );
}
