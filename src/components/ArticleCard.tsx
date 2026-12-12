import Link from "next/link";
import type { Article } from "@/content/types";
import { getCategory } from "@/content/categories";
import { CategoryIcon } from "./CategoryIcon";
import { ReviewBadge } from "./ReviewBox";
import { formatDate } from "@/lib/site";

export function CoverArt({ categorySlug, size = "md", fill = false, image }: { categorySlug: string; size?: "md" | "lg"; fill?: boolean; image?: Article["image"] }) {
  const cat = getCategory(categorySlug);
  if (image?.url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`${image.url}?w=1200&auto=format&q=75`} alt={image.alt} loading="lazy" className={`w-full object-cover ${fill ? "h-full min-h-56" : size === "lg" ? "aspect-[16/9]" : "aspect-[16/10]"}`} />
    );
  }
  return (
    <div className={`dna-grid relative flex items-center justify-center overflow-hidden bg-ink ${fill ? "h-full min-h-56" : size === "lg" ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
      <div className="helix-gradient absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-40 blur-2xl" />
      <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-pulse/30 blur-2xl" />
      <CategoryIcon name={cat?.icon ?? ""} className={`relative text-white/90 ${size === "lg" ? "h-20 w-20" : "h-12 w-12"}`} strokeWidth={1.4} />
    </div>
  );
}

export function ArticleCard({ article, variant = "default" }: { article: Article; variant?: "default" | "feature" | "compact" }) {
  const cat = getCategory(article.category);
  if (variant === "compact") {
    return (
      <Link href={`/articles/${article.slug}`} className="group flex gap-4 rounded-2xl p-2 hover:bg-white">
        <div className="w-28 shrink-0 overflow-hidden rounded-xl sm:w-32"><CoverArt categorySlug={article.category} image={article.image} /></div>
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-helix">{cat?.name}</p>
          <h3 className="mt-1 line-clamp-2 font-bold leading-snug group-hover:text-helix">{article.title}</h3>
          <p className="mt-1 text-xs text-slate-500">{formatDate(article.publishedAt)} · {article.readMinutes} min read</p>
        </div>
      </Link>
    );
  }
  return (
    <Link
      href={`/articles/${article.slug}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${variant === "feature" ? "lg:col-span-2 lg:row-span-2" : ""}`}
    >
      {variant === "feature" ? (
        <div className="flex-1"><CoverArt categorySlug={article.category} size="lg" fill image={article.image} /></div>
      ) : (
        <CoverArt categorySlug={article.category} image={article.image} />
      )}
      <div className={`flex flex-col gap-3 p-5 ${variant === "feature" ? "" : "flex-1"}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cat?.tint}`}>{cat?.name}</span>
          <ReviewBadge review={article.review} />
        </div>
        <h3 className={`font-extrabold leading-snug tracking-tight group-hover:text-helix ${variant === "feature" ? "text-2xl sm:text-3xl" : "text-lg"}`}>
          {article.title}
        </h3>
        <p className="line-clamp-3 text-slate-600">{article.summary}</p>
        <p className="mt-auto pt-2 text-xs text-slate-500">{formatDate(article.publishedAt)} · {article.readMinutes} min read</p>
      </div>
    </Link>
  );
}
