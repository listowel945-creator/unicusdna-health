import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageHero } from "@/components/ui";
import { SearchResults } from "@/components/SearchResults";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <>
      <PageHero eyebrow="Search" title="Search health information" />
      <Container className="py-10">
        <Suspense fallback={<p className="text-slate-600">Loading search…</p>}>
          <SearchResults />
        </Suspense>
      </Container>
    </>
  );
}
