import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageHero } from "@/components/ui";
import { SearchResults } from "@/components/SearchResults";
import { buildSearchIndex } from "@/lib/search-server";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage() {
  const index = await buildSearchIndex();
  return (
    <>
      <PageHero eyebrow="Search" title="Search health information" />
      <Container className="py-10">
        <Suspense fallback={<p className="text-slate-600">Loading search…</p>}>
          <SearchResults index={index} />
        </Suspense>
      </Container>
    </>
  );
}
