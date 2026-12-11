import type { Metadata } from "next";
import { Container, PageHero, SampleNotice } from "@/components/ui";
import { MythCard } from "@/components/MythCard";
import { myths } from "@/content/myths";

export const metadata: Metadata = { title: "Myth busters", description: "Common health myths checked against the evidence." };

export default function MythsPage() {
  return (
    <>
      <PageHero eyebrow="Myth vs fact" title="Myth busters" intro="Heard something on WhatsApp? We check popular health claims against the best available evidence, and show our sources." />
      <Container className="py-10">
        <SampleNotice className="mb-8" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {myths.map((m) => <MythCard key={m.slug} myth={m} showSources />)}
        </div>
      </Container>
    </>
  );
}
