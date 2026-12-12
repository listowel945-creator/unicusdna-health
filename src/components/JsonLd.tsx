import type { Article, Person } from "@/content/types";
import { getCategory } from "@/content/categories";
import { site } from "@/lib/site";

// Structured data so search engines understand each article is reviewed
// health information (schema.org MedicalWebPage).

function personLd(p: Person | null | undefined) {
  if (!p || p.placeholder) return undefined;
  return { "@type": "Person", name: p.name, jobTitle: p.role || undefined, description: p.credentials || undefined };
}

export function ArticleJsonLd({ article }: { article: Article }) {
  const url = `${site.url}/articles/${article.slug}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    url,
    headline: article.title,
    name: article.title,
    description: article.summary,
    inLanguage: "en-GH",
    datePublished: article.publishedAt,
    lastReviewed: article.review.reviewedAt ?? undefined,
    reviewedBy: personLd(article.review.reviewer),
    author: personLd(article.author),
    about: getCategory(article.category)?.name,
    keywords: article.tags.join(", ") || undefined,
    image: article.image?.url,
    citation: article.references.map((r) => ({ "@type": "CreativeWork", name: r.label, url: r.url })),
    publisher: { "@type": "Organization", name: site.displayName, url: site.url },
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
