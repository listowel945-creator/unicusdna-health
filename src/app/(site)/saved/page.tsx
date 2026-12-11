import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { SavedList } from "@/components/SavedList";
import { getArticles, getMedicines } from "@/lib/cms";

export const metadata: Metadata = { title: "Saved" };

export default async function SavedPage() {
  const [articles, medicines] = await Promise.all([getArticles(), getMedicines()]);
  const items = [
    ...articles.map((a) => ({ id: a.slug, href: `/articles/${a.slug}`, title: a.title, kind: "Article" })),
    ...medicines.map((m) => ({ id: `medicine:${m.slug}`, href: `/medicines/${m.slug}`, title: m.name, kind: "Medicine guide" })),
  ];
  return (
    <>
      <PageHero eyebrow="Your library" title="Saved for later" intro="Articles you save are kept on this device. Account sync arrives in a later stage." />
      <Container className="py-10"><SavedList items={items} /></Container>
    </>
  );
}
