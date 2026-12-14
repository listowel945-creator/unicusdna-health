import type { Metadata } from "next";
import { Container, PageHero, SampleNotice } from "@/components/ui";
import { MythCard } from "@/components/MythCard";
import { getMyths } from "@/lib/cms";

export const metadata: Metadata = { title: "Myth busters", description: "Common health myths checked against the evidence." };

export default async function MythsPage() {
  const myths = await getMyths();
  return (
    <>
      <PageHero eyebrow="Myth vs fact" title="Myth busters" intro="Heard something on WhatsApp? We check popular health claims against the best available evidence, and show our sources." />
      <Container className="py-10">
        <SampleNotice className="mb-8" />
        <h2 className="sr-only">All myths</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {myths.map((m) => <MythCard key={m.slug} myth={m} showSources />)}
        </div>
      </Container>
    </>
  );
}
