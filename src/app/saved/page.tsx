import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { SavedList } from "@/components/SavedList";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <>
      <PageHero eyebrow="Your library" title="Saved for later" intro="Articles you save are kept on this device. Account sync arrives in a later stage." />
      <Container className="py-10"><SavedList /></Container>
    </>
  );
}
