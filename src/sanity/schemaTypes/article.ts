import { defineField, defineType } from "sanity";
import { bodyField, categoryOptions, clinicalReviewRule, mainImageField } from "./shared";

export const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "safety", title: "Review & sources" },
    { name: "publishing", title: "Publishing" },
  ],
  validation: (r) => r.custom((doc) => clinicalReviewRule(doc as Record<string, unknown>)),
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required().max(110) }),
    defineField({ name: "slug", title: "Web address", type: "slug", group: "content", options: { source: "title", maxLength: 80 }, validation: (r) => r.required() }),
    defineField({ name: "summary", type: "text", rows: 3, group: "content", description: "One or two sentences shown on cards and in Google.", validation: (r) => r.required().max(220) }),
    defineField({ name: "category", type: "string", group: "content", options: { list: categoryOptions }, validation: (r) => r.required() }),
    defineField({ name: "tags", type: "array", of: [{ type: "string" }], group: "content", options: { layout: "tags" } }),
    mainImageField,
    { ...bodyField, group: "content" },
    defineField({ name: "isClinical", title: "Clinical content", type: "boolean", group: "safety", initialValue: true, description: "Clinical content must have a reviewer, a review date and references before it can be published." }),
    defineField({ name: "author", type: "reference", to: [{ type: "person" }], group: "safety", validation: (r) => r.required() }),
    defineField({ name: "review", type: "review", group: "safety" }),
    defineField({ name: "references", type: "array", of: [{ type: "sourceReference" }], group: "safety" }),
    defineField({ name: "publishedAt", title: "Publish date", type: "datetime", group: "publishing", description: "Set a future date to schedule: the article appears automatically after this time.", initialValue: () => new Date().toISOString(), validation: (r) => r.required() }),
    defineField({ name: "featured", title: "Feature on homepage", type: "boolean", group: "publishing", initialValue: false }),
    defineField({ name: "trending", title: "Show in trending", type: "boolean", group: "publishing", initialValue: false }),
    defineField({ name: "readMinutes", title: "Reading time (minutes)", type: "number", group: "publishing", initialValue: 4 }),
  ],
  orderings: [{ title: "Newest first", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", subtitle: "category", media: "mainImage", reviewer: "review.reviewer.name" },
    prepare: ({ title, subtitle, media, reviewer }) => ({ title, media, subtitle: `${subtitle ?? ""} · ${reviewer ? `Reviewed by ${reviewer}` : "Awaiting review"}` }),
  },
});
