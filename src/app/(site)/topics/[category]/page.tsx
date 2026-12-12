import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHero, SectionHeading } from "@/components/ui";
import { ArticleCard } from "@/components/ArticleCard";
import { VideoCard } from "@/components/VideoCard";
import { MythCard } from "@/components/MythCard";
import { categories, getCategory } from "@/content/categories";
import { getArticles, getMyths, getVideos } from "@/lib/cms";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/topics/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = getCategory(category);
  return c ? { title: c.name, description: c.blurb } : {};
}

export default async function TopicPage({ params }: PageProps<"/topics/[category]">) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) notFound();
  const [sortedArticles, videos, myths] = await Promise.all([getArticles(), getVideos(), getMyths()]);
  const arts = sortedArticles.filter((a) => a.category === cat.slug);
  const vids = videos.filter((v) => v.category === cat.slug);
  const ms = myths.filter((m) => m.category === cat.slug);
  const empty = !arts.length && !vids.length && !ms.length;

  return (
    <>
      <PageHero eyebrow="Health topic" title={cat.name} intro={cat.blurb} />
      <Container className="space-y-14 py-10">
        {empty && <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-600">New content for this topic is on the way.</p>}
        {arts.length > 0 && (
          <section>
            <SectionHeading title="Articles" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{arts.map((a) => <ArticleCard key={a.slug} article={a} />)}</div>
          </section>
        )}
        {vids.length > 0 && (
          <section>
            <SectionHeading title="Videos" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{vids.map((v) => <VideoCard key={v.slug} video={v} />)}</div>
          </section>
        )}
        {ms.length > 0 && (
          <section>
            <SectionHeading title="Myth busters" />
            <div className="grid gap-6 md:grid-cols-3">{ms.map((m) => <MythCard key={m.slug} myth={m} />)}</div>
          </section>
        )}
      </Container>
    </>
  );
}
