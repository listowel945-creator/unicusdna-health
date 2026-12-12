import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Medical disclaimer" };

export default function DisclaimerPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Medical disclaimer" intro="Draft wording. To be checked by a legal adviser before launch." />
      <Container className="max-w-3xl space-y-4 py-10 text-lg leading-relaxed text-slate-800">
        <p>The information on unicusdna is for general education only. It is not medical advice and does not replace a consultation, diagnosis or treatment from a qualified health professional who knows your circumstances.</p>
        <p>Do not start, stop or change any medicine, or delay seeking care, because of something you read or watch here. Always read the patient leaflet and follow the advice of your prescriber or pharmacist.</p>
        <p>Answers in &ldquo;Ask a health professional&rdquo; are general and are not a consultation. No professional-patient relationship is created by using this site.</p>
        <p>We work hard to keep content accurate and up to date, but medical knowledge changes. Each clinical page shows when it was last reviewed.</p>
        <p className="rounded-2xl border border-red-200 bg-red-50 p-5"><strong>In an emergency, call 112 or go to the nearest hospital.</strong></p>
      </Container>
    </>
  );
}
