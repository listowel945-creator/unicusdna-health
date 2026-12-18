import { defineField, defineType } from "sanity";
import { categoryOptions, clinicalReviewRule } from "./shared";
import { parseYouTube } from "../../lib/youtube";
import { YouTubeInput } from "../components/YouTubeInput";

export const video = defineType({
  name: "video",
  title: "Video",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({
      name: "youtubeUrl",
      title: "YouTube link",
      type: "url",
      description: "Open the video on YouTube, tap Share, then Copy link, and paste it here. Shorts, normal videos and live streams all work. A player appears below so you can check it is the right video. A channel link such as youtube.com/@yourname will not play.",
      components: { input: YouTubeInput },
      validation: (r) => [
        r.custom((url?: string) => !url || !!parseYouTube(url) || "This is not a link to one video. Open the video itself on YouTube, tap Share, then Copy link, and paste that here."),
        r.custom((url?: string) => !!url || "No video link yet: this will show as \"Coming soon\" on the site.").warning(),
      ],
    }),
    defineField({ name: "summary", type: "string" }),
    defineField({ name: "category", type: "string", options: { list: categoryOptions }, validation: (r) => r.required() }),
    defineField({ name: "durationSeconds", title: "Length (seconds)", type: "number", initialValue: 60 }),
    defineField({ name: "publishedAt", title: "Publish date", type: "datetime", description: "Set a future date to schedule the video.", initialValue: () => new Date().toISOString(), validation: (r) => r.required() }),
  ],
  preview: {
    select: { title: "title", url: "youtubeUrl" },
    prepare: ({ title, url }) => {
      const v = parseYouTube(url);
      return {
        title,
        subtitle: v ? (v.isShort ? "YouTube Short" : "YouTube video") : "No video link yet (shows as Coming soon)",
        imageUrl: v ? `https://i.ytimg.com/vi/${v.id}/default.jpg` : undefined,
      };
    },
  },
});

export const myth = defineType({
  name: "myth",
  title: "Myth buster",
  type: "document",
  fields: [
    defineField({ name: "claim", title: "The claim", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "claim", maxLength: 60 }, validation: (r) => r.required() }),
    defineField({ name: "verdict", type: "string", options: { list: [{ title: "Myth", value: "myth" }, { title: "Fact", value: "fact" }, { title: "Partly true", value: "partly-true" }], layout: "radio" }, validation: (r) => r.required() }),
    defineField({ name: "explanation", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "category", type: "string", options: { list: categoryOptions }, validation: (r) => r.required() }),
    defineField({ name: "references", type: "array", of: [{ type: "sourceReference" }], validation: (r) => r.required().min(1) }),
    defineField({ name: "publishedAt", type: "datetime", initialValue: () => new Date().toISOString() }),
  ],
  preview: { select: { title: "claim", subtitle: "verdict" } },
});

export const medicineGuide = defineType({
  name: "medicineGuide",
  title: "Medicine guide",
  type: "document",
  validation: (r) => r.custom((doc) => clinicalReviewRule(doc as Record<string, unknown>)),
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "name" }, validation: (r) => r.required() }),
    defineField({ name: "alsoKnownAs", title: "Also known as", type: "string" }),
    defineField({ name: "usedFor", title: "Used for", type: "text", rows: 2, validation: (r) => r.required() }),
    defineField({ name: "howToTake", title: "How to take it", type: "array", of: [{ type: "string" }], validation: (r) => r.required().min(1) }),
    defineField({ name: "sideEffects", title: "Possible side effects", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "cautions", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "seekHelp", title: "Get help if", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "author", type: "reference", to: [{ type: "person" }] }),
    defineField({ name: "review", type: "review" }),
    defineField({ name: "references", type: "array", of: [{ type: "sourceReference" }] }),
  ],
});

export const qanda = defineType({
  name: "qanda",
  title: "Published Q&A",
  type: "document",
  validation: (r) => r.custom((doc) => clinicalReviewRule({ ...(doc as Record<string, unknown>), review: { reviewer: (doc as { answeredBy?: unknown })?.answeredBy, reviewedAt: (doc as { answeredAt?: unknown })?.answeredAt }, references: [1] })),
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "question", maxLength: 60 }, validation: (r) => r.required() }),
    defineField({ name: "askedBy", title: "Asked by (anonymous)", type: "string", description: "e.g. Reader, 30s, Tamale. Never a name." }),
    defineField({ name: "answer", type: "array", of: [{ type: "text" }], validation: (r) => r.required() }),
    defineField({ name: "category", type: "string", options: { list: categoryOptions }, validation: (r) => r.required() }),
    defineField({ name: "answeredBy", type: "reference", to: [{ type: "person" }], options: { filter: "canReview == true" } }),
    defineField({ name: "answeredAt", type: "date" }),
  ],
});
