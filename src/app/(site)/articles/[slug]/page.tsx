import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, Info } from "lucide-react";
import { Container, SampleNotice } from "@/components/ui";
import { ArticleCard, CoverArt } from "@/components/ArticleCard";
import { MedicalDisclaimer, ReviewBox } from "@/components/ReviewBox";
import { ShareBar } from "@/components/ShareBar";
import { getArticle, getArticles } from "@/lib/cms";
import { getCategory } from "@/content/categories";
import type { Block } from "@/content/types";

export async function generateStaticParams() {
  const all = await getArticles();
  return all.length ? all.map((a) => ({ slug: a.slug })) : [{ slug: "coming-soon" }];
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return {};
  return { title: a.title, description: a.summary, openGraph: { title: a.title, description: a.summary, type: "article" } };
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 className="mt-10 font-sans text-2xl font-extrabold tracking-tight">{block.text}</h2>;
    case "ul":
      return <ul className="list-disc space-y-2 pl-6 marker:text-helix">{block.items.map((i) => <li key={i}>{i}</li>)}</ul>;
    case "callout":
      return (
        <div className={`flex gap-3 rounded-2xl border p-5 font-sans text-base ${block.tone === "warning" ? "border-amber-300 bg-amber-50" : "border-helix/30 bg-helix-50"}`}>
          {block.tone === "warning" ? <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" /> : <Info className="mt-0.5 h-5 w-5 shrink-0 text-helix" aria-hidden="true" />}
          <p>{block.text}</p>
        </div>
      );
    default:
      return <p>{block.text}</p>;
  }
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const cat = getCategory(article.category);
  const articles = await getArticles();
  const related = articles.filter((a) => a.slug !== article.slug && (a.category === article.category || a.tags.some((t) => article.tags.includes(t)))).slice(0, 3);
  const moreRelated = related.length ? related : articles.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <article>
      <header className="dna-grid bg-ink text-white">
        <Container className="max-w-4xl py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-white/70">
            <Link href="/articles" className="hover:text-pulse">Articles</Link> <span aria-hidden="true">/</span>{" "}
            <Link href={`/topics/${cat?.slug}`} className="text-pulse hover:underline">{cat?.name}</Link>
          </nav>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{article.title}</h1>
          <p className="mt-4 text-lg text-white/80">{article.summary}</p>
          <p className="mt-4 font-mono text-xs uppercase tracking-widest text-white/60">{article.readMinutes} min read</p>
        </Container>
      </header>

      <Container className="max-w-4xl">
        <div className="-mt-1 h-40 overflow-hidden rounded-b-3xl sm:h-56"><CoverArt categorySlug={article.category} size="lg" fill image={article.image} /></div>
        <div className="mt-8 space-y-6">
          <SampleNotice />
          <ReviewBox review={article.review} author={article.author} publishedAt={article.publishedAt} />
          <ShareBar title={article.title} slug={article.slug} />
        </div>

        <div className="mx-auto mt-10 max-w-2xl space-y-5 font-serif text-[1.15rem] leading-[1.75] text-slate-800">
          {article.body.map((b, i) => <BlockView key={i} block={b} />)}
        </div>

        <div className="mx-auto mt-12 max-w-2xl space-y-8">
          <section aria-labelledby="refs">
            <h2 id="refs" className="text-xl font-extrabold">References</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm text-slate-700">
              {article.references.map((r) => (
                <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="text-helix underline">{r.label}</a></li>
              ))}
            </ol>
          </section>
          <MedicalDisclaimer />
          <div className="flex flex-wrap gap-2">
            {article.tags.map((t) => (
              <Link key={t} href={`/search?q=${encodeURIComponent(t)}`} className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700 hover:bg-helix-50 hover:text-helix">#{t}</Link>
            ))}
          </div>
          <section aria-labelledby="comments" className="rounded-2xl border border-dashed border-slate-300 p-6 text-center">
            <h2 id="comments" className="font-extrabold">Comments</h2>
            <p className="mt-1 text-sm text-slate-600">Moderated reader comments arrive in Stage 4.</p>
          </section>
        </div>
      </Container>

      <Container className="mt-16">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Related reading</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {moreRelated.map((a) => <ArticleCard key={a.slug} article={a} />)}
        </div>
      </Container>
    </article>
  );
}
