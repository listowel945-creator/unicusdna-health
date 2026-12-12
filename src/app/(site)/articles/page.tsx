import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, SampleNotice } from "@/components/ui";
import { ArticleCard } from "@/components/ArticleCard";
import { getArticles } from "@/lib/cms";
import { categories } from "@/content/categories";

export const metadata: Metadata = { title: "Health articles", description: "Clear, referenced and clinically reviewed health articles." };

export default async function ArticlesPage() {
  const sortedArticles = await getArticles();
  return (
    <>
      <PageHero eyebrow="Read" title="Health articles" intro="In-depth, referenced explainers written in plain language and checked by health professionals." />
      <Container className="py-10">
        <SampleNotice className="mb-8" />
        <nav aria-label="Filter by topic" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          <span className="shrink-0 rounded-full bg-ink px-4 py-2 text-sm font-bold text-white">All</span>
          {categories.map((c) => (
            <Link key={c.slug} href={`/topics/${c.slug}`} className="shrink-0 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-helix hover:text-helix">
              {c.name}
            </Link>
          ))}
        </nav>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sortedArticles.map((a) => <ArticleCard key={a.slug} article={a} />)}
          {!sortedArticles.length && <p className="text-slate-600">New articles are on the way.</p>}
        </div>
      </Container>
    </>
  );
}
