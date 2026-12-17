import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, sanityConfigured } from "@/sanity/env";
import { fromPortableText } from "./portable";
import type { Article, MedicineGuide, Myth, Person, PracticeNote, QAndA, Video } from "@/content/types";
import * as sample from "@/content/sample";

// Single place the site reads content from. Until Sanity is connected (no
// project id in the environment) it serves the bundled sample content, so the
// site always works. Once connected, everything comes from the editor.
// useCdn is off: Next already caches results, and the live API guarantees a
// publish is visible as soon as the webhook clears that cache.

const client = sanityConfigured ? createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" }) : null;

async function query<T>(groq: string, params: Record<string, unknown> = {}): Promise<T> {
  return client!.fetch<T>(groq, params);
}

const personFields = `"id": slug.current, name, "credentials": coalesce(credentials, ""), "role": coalesce(role, ""), registration, "bio": coalesce(bio, ""), "photoUrl": photo.asset->url, canReview, featured`;
const reviewFields = `"review": { "reviewer": review.reviewer->{${personFields}}, "reviewedAt": review.reviewedAt, "nextReviewDue": review.nextReviewDue }`;
const refFields = `"references": coalesce(references[]{label, url}, [])`;
const visible = `!(_id in path("drafts.**")) && defined(slug.current) && (!defined(publishedAt) || publishedAt <= now())`;

type RawArticle = Omit<Article, "body" | "publishedAt"> & { body: Parameters<typeof fromPortableText>[0]; publishedAt: string };

const articleProjection = `{
  "slug": slug.current, title, summary, category, "tags": coalesce(tags, []),
  "author": author->{${personFields}},
  "image": select(defined(mainImage.asset) => { "url": mainImage.asset->url, "alt": coalesce(mainImage.alt, "") }, null),
  publishedAt, "readMinutes": coalesce(readMinutes, 4), featured, trending, body, ${refFields}, ${reviewFields}
}`;

const toArticle = (a: RawArticle): Article => ({ ...a, publishedAt: a.publishedAt?.slice(0, 10), body: fromPortableText(a.body) });

export async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms");
  if (!client) return sample.sortedArticles;
  const rows = await query<RawArticle[]>(`*[_type == "article" && ${visible}] | order(publishedAt desc) ${articleProjection}`);
  return rows.map(toArticle);
}

export async function getArticle(slug: string): Promise<Article | undefined> {
  return (await getArticles()).find((a) => a.slug === slug);
}

export async function getVideos(): Promise<Video[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms");
  if (!client) return sample.videos;
  const rows = await query<(Omit<Video, "youtubeId"> & { youtubeUrl?: string })[]>(
    `*[_type == "video" && ${visible}] | order(publishedAt desc) { "slug": slug.current, title, "summary": coalesce(summary, ""), category, youtubeUrl, "durationSeconds": coalesce(durationSeconds, 60), "publishedAt": publishedAt }`,
  );
  return rows.map(({ youtubeUrl, ...v }) => ({ ...v, publishedAt: v.publishedAt?.slice(0, 10), youtubeId: youtubeIdFrom(youtubeUrl) }));
}

export async function getMyths(): Promise<Myth[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms");
  if (!client) return sample.myths;
  return query<Myth[]>(`*[_type == "myth" && ${visible}] | order(publishedAt desc) { "slug": slug.current, claim, verdict, explanation, category, ${refFields} }`);
}

export async function getMedicines(): Promise<MedicineGuide[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms");
  if (!client) return sample.medicines;
  return query<MedicineGuide[]>(`*[_type == "medicineGuide" && ${visible}] | order(name asc) {
    "slug": slug.current, name, "alsoKnownAs": coalesce(alsoKnownAs, ""), usedFor,
    "howToTake": coalesce(howToTake, []), "sideEffects": coalesce(sideEffects, []), "cautions": coalesce(cautions, []), "seekHelp": coalesce(seekHelp, []),
    "author": author->{${personFields}}, ${refFields}, ${reviewFields}
  }`);
}

export async function getMedicine(slug: string) {
  return (await getMedicines()).find((m) => m.slug === slug);
}

export async function getQandA(): Promise<QAndA[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms");
  if (!client) return sample.qanda;
  return query<QAndA[]>(`*[_type == "qanda" && ${visible}] | order(answeredAt desc) { "slug": slug.current, question, "askedBy": coalesce(askedBy, "Reader"), "answer": coalesce(answer, []), category, "answeredBy": answeredBy->{${personFields}} }`);
}

export async function getPeople(): Promise<Person[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms");
  if (!client) return sample.people;
  return query<Person[]>(`*[_type == "person" && ${visible}] | order(name asc) {${personFields}}`);
}

type RawNote = Omit<PracticeNote, "body" | "publishedAt"> & { body: Parameters<typeof fromPortableText>[0]; publishedAt: string };

export async function getPracticeNotes(): Promise<PracticeNote[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cms");
  if (!client) return sample.practiceNotes;
  const rows = await query<RawNote[]>(`*[_type == "practiceNote" && ${visible}] | order(publishedAt desc) {
    "slug": slug.current, title, summary, category, "setting": coalesce(setting, null), body, "keyLearning": coalesce(keyLearning, ""),
    "author": author->{${personFields}}, "discussionOpen": coalesce(discussionOpen, true), publishedAt
  }`);
  return rows.map((n) => ({ ...n, publishedAt: n.publishedAt?.slice(0, 10), body: fromPortableText(n.body) }));
}

export async function getPracticeNote(slug: string): Promise<PracticeNote | undefined> {
  return (await getPracticeNotes()).find((n) => n.slug === slug);
}

export function youtubeIdFrom(url?: string | null): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}
