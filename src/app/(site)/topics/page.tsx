import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui";
import { CategoryIcon } from "@/components/CategoryIcon";
import { categories } from "@/content/categories";
import { getArticles, getMyths, getVideos } from "@/lib/cms";

export const metadata: Metadata = { title: "Health topics", description: "Browse health information by topic." };

export default async function TopicsPage() {
  const [articles, videos, myths] = await Promise.all([getArticles(), getVideos(), getMyths()]);
  return (
    <>
      <PageHero eyebrow="Browse" title="Health topics" intro="Find articles, videos and myth busters grouped by topic." />
      <Container className="py-10">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const count = articles.filter((a) => a.category === c.slug).length + videos.filter((v) => v.category === c.slug).length + myths.filter((m) => m.category === c.slug).length;
            return (
              <li key={c.slug}>
                <Link href={`/topics/${c.slug}`} className="group flex h-full gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${c.tint}`}>
                    <CategoryIcon name={c.icon} className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-extrabold group-hover:text-helix">{c.name}</span>
                    <span className="mt-1 block text-sm text-slate-600">{c.blurb}</span>
                    <span className="mt-2 block font-mono text-xs text-slate-500">{count} {count === 1 ? "item" : "items"}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
