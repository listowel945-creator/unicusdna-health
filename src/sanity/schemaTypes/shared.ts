import { defineArrayMember, defineField, defineType } from "sanity";
import { categories } from "../../content/categories";

export const categoryOptions = categories.map((c) => ({ title: c.name, value: c.slug }));

/** A cited source. Named "sourceReference" because "reference" is reserved by Sanity. */
export const sourceReference = defineType({
  name: "sourceReference",
  title: "Reference",
  type: "object",
  fields: [
    defineField({ name: "label", title: "Citation", type: "string", description: "e.g. World Health Organization. Malaria fact sheet. 2026.", validation: (r) => r.required() }),
    defineField({ name: "url", title: "Link", type: "url", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "url" } },
});

export const review = defineType({
  name: "review",
  title: "Clinical review",
  type: "object",
  fields: [
    defineField({ name: "reviewer", title: "Reviewed by", type: "reference", to: [{ type: "person" }], options: { filter: "canReview == true" } }),
    defineField({ name: "reviewedAt", title: "Review date", type: "date" }),
    defineField({ name: "nextReviewDue", title: "Next review due", type: "date", description: "Usually 2 years after review; 1 year for medicine guides." }),
  ],
});

export const callout = defineType({
  name: "callout",
  title: "Callout box",
  type: "object",
  fields: [
    defineField({ name: "tone", type: "string", options: { list: [{ title: "Warning (amber)", value: "warning" }, { title: "Information (violet)", value: "info" }], layout: "radio" }, initialValue: "info" }),
    defineField({ name: "text", type: "text", rows: 3, validation: (r) => r.required() }),
  ],
  preview: { select: { title: "text", subtitle: "tone" } },
});

export const bodyField = defineField({
  name: "body",
  title: "Body",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [{ title: "Paragraph", value: "normal" }, { title: "Heading", value: "h2" }],
      lists: [{ title: "Bullets", value: "bullet" }],
      marks: { decorators: [{ title: "Bold", value: "strong" }, { title: "Italic", value: "em" }], annotations: [] },
    }),
    defineArrayMember({ type: "callout" }),
  ],
  validation: (r) => r.required(),
});

export const mainImageField = defineField({
  name: "mainImage",
  title: "Main image",
  type: "image",
  options: { hotspot: true },
  fields: [defineField({ name: "alt", title: "Alt text (describe the image for screen readers)", type: "string", validation: (r) => r.required() })],
});

/** Blocks publishing of clinical content that lacks a reviewer, review date or references. */
export function clinicalReviewRule(doc: Record<string, unknown> | undefined) {
  if (!doc || doc.isClinical === false) return true;
  const rev = (doc.review ?? {}) as { reviewer?: unknown; reviewedAt?: unknown };
  const refs = (doc.references ?? []) as unknown[];
  const missing = [
    !rev.reviewer && "a clinical reviewer",
    !rev.reviewedAt && "a review date",
    refs.length === 0 && "at least one reference",
  ].filter(Boolean);
  return missing.length ? `Clinical content cannot be published without ${missing.join(", ")}.` : true;
}
