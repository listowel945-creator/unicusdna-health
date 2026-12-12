import { categories, getCategory } from "@/content/categories";
import type { Article, MedicineGuide, Myth, QAndA, Video } from "@/content/types";

export interface SearchItem {
  type: "Article" | "Video" | "Myth" | "Medicine" | "Q&A" | "Topic";
  title: string;
  summary: string;
  href: string;
  category?: string;
  haystack: string;
}

const norm = (s: string) => s.toLowerCase();

// Built on the server from CMS content, then searched in the browser.
export function makeIndex({ articles, videos, myths, medicines, qanda }: { articles: Article[]; videos: Video[]; myths: Myth[]; medicines: MedicineGuide[]; qanda: QAndA[] }): SearchItem[] {
  return [
  ...articles.map((a) => ({
    type: "Article" as const, title: a.title, summary: a.summary, href: `/articles/${a.slug}`,
    category: getCategory(a.category)?.name,
    haystack: norm([a.title, a.summary, a.tags.join(" "), a.body.map((b) => ("text" in b ? b.text : b.type === "ul" ? b.items.join(" ") : "")).join(" ")].join(" ")),
  })),
  ...videos.map((v) => ({
    type: "Video" as const, title: v.title, summary: v.summary, href: `/videos#${v.slug}`,
    category: getCategory(v.category)?.name, haystack: norm(`${v.title} ${v.summary}`),
  })),
  ...myths.map((m) => ({
    type: "Myth" as const, title: m.claim, summary: m.explanation, href: `/myths#${m.slug}`,
    category: getCategory(m.category)?.name, haystack: norm(`${m.claim} ${m.explanation}`),
  })),
  ...medicines.map((m) => ({
    type: "Medicine" as const, title: m.name, summary: m.usedFor, href: `/medicines/${m.slug}`,
    category: "Pharmacy & Medication Safety", haystack: norm(`${m.name} ${m.alsoKnownAs} ${m.usedFor} ${m.howToTake.join(" ")}`),
  })),
  ...qanda.map((q) => ({
    type: "Q&A" as const, title: q.question, summary: q.answer[0], href: `/ask#${q.slug}`,
    category: getCategory(q.category)?.name, haystack: norm(`${q.question} ${q.answer.join(" ")}`),
  })),
  ...categories.map((c) => ({
    type: "Topic" as const, title: c.name, summary: c.blurb, href: `/topics/${c.slug}`,
    haystack: norm(`${c.name} ${c.blurb}`),
  })),
  ];
}

export function search(searchIndex: SearchItem[], query: string): SearchItem[] {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return searchIndex
    .map((item) => ({
      item,
      score: terms.reduce((s, t) => s + (item.haystack.includes(t) ? 1 : 0) + (norm(item.title).includes(t) ? 2 : 0), 0),
    }))
    .filter((r) => terms.every((t) => r.item.haystack.includes(t) || norm(r.item.title).includes(t)))
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}
