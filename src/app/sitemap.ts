import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { categories } from "@/content/categories";
import { getArticles, getMedicines, getPracticeNotes } from "@/lib/cms";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms");

  const [articles, medicines, notes] = await Promise.all([getArticles(), getMedicines(), getPracticeNotes()]);
  const u = (path: string) => `${site.url}${path}`;
  const pages = ["", "/articles", "/videos", "/topics", "/medicines", "/myths", "/practice-notes", "/ask", "/about", "/contact", "/disclaimer", "/privacy"];

  return [
    ...pages.map((p) => ({ url: u(p), changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...categories.map((c) => ({ url: u(`/topics/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...articles.map((a) => ({ url: u(`/articles/${a.slug}`), lastModified: a.review.reviewedAt ?? a.publishedAt, priority: 0.8 })),
    ...medicines.map((m) => ({ url: u(`/medicines/${m.slug}`), priority: 0.8 })),
    ...notes.map((n) => ({ url: u(`/practice-notes/${n.slug}`), lastModified: n.publishedAt, priority: 0.6 })),
  ];
}
