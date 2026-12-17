import { defineField, defineType } from "sanity";
import { bodyField, categoryOptions } from "./shared";

const checks = [
  { name: "identifiersRemoved", title: "I have removed or changed names, ages, dates, places and any rare detail that could identify a patient, carer or colleague." },
  { name: "cannotBeRecognised", title: "Nobody, including the patient, could reasonably recognise themselves or another person from this note (or I have their written consent)." },
  { name: "professionalTone", title: "The note does not criticise a named or recognisable colleague, employer or pharmacy, and gives no personal medical advice." },
] as const;

/** An anonymised reflection from the owner's own practice, open for reader discussion. */
export const practiceNote = defineType({
  name: "practiceNote",
  title: "Practice note",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "safety", title: "Confidentiality check" },
    { name: "publishing", title: "Publishing" },
  ],
  validation: (r) =>
    r.custom((doc) => {
      const a = ((doc as Record<string, unknown> | undefined)?.anonymisation ?? {}) as Record<string, boolean | undefined>;
      return checks.every((c) => a[c.name] === true) ? true : "Tick all three confidentiality checks (GPhC Standard 5) before publishing.";
    }),
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required().max(110) }),
    defineField({ name: "slug", title: "Web address", type: "slug", group: "content", options: { source: "title", maxLength: 80 }, validation: (r) => r.required() }),
    defineField({ name: "summary", type: "text", rows: 3, group: "content", description: "One or two sentences shown on the list page.", validation: (r) => r.required().max(220) }),
    defineField({ name: "category", title: "Topic", type: "string", group: "content", options: { list: categoryOptions }, validation: (r) => r.required() }),
    defineField({
      name: "setting",
      title: "Practice setting",
      type: "string",
      group: "content",
      options: { list: ["Community pharmacy", "GP practice", "Hospital", "Care home", "Online / remote", "Other"] },
    }),
    { ...bodyField, group: "content", description: "Describe what happened in general terms. Change any detail that could identify someone." },
    defineField({ name: "keyLearning", title: "Key learning", type: "text", rows: 3, group: "content", description: "What you, or readers, can take away. Shown in a highlighted box.", validation: (r) => r.required().max(600) }),
    defineField({
      name: "anonymisation",
      title: "Confidentiality check",
      type: "object",
      group: "safety",
      description: "Required before publishing. See GPhC Standards for pharmacy professionals (Standard 5) and 'Demonstrating professionalism online'.",
      fields: checks.map((c) => defineField({ name: c.name, title: c.title, type: "boolean", initialValue: false })),
    }),
    defineField({ name: "author", type: "reference", to: [{ type: "person" }], group: "publishing" }),
    defineField({ name: "discussionOpen", title: "Allow comments", type: "boolean", group: "publishing", initialValue: true, description: "Turn off to close the discussion. Existing comments stay visible." }),
    defineField({ name: "publishedAt", title: "Publish date", type: "datetime", group: "publishing", initialValue: () => new Date().toISOString(), validation: (r) => r.required() }),
  ],
  orderings: [{ title: "Newest first", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "setting" } },
});
