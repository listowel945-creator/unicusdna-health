import { defineField, defineType } from "sanity";

export const person = defineType({
  name: "person",
  title: "Author / reviewer",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "name" }, validation: (r) => r.required() }),
    defineField({ name: "credentials", type: "string", description: "e.g. MPharm, MBChB, RN" }),
    defineField({ name: "role", type: "string", description: "e.g. Editor-in-chief, Contributing doctor" }),
    defineField({ name: "registration", title: "Professional registration", type: "string", description: "e.g. GPhC 20XXXXX, Pharmacy Council Ghana, MDC" }),
    defineField({ name: "canReview", title: "Can sign off clinical content", type: "boolean", initialValue: false }),
    defineField({ name: "photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "bio", type: "text", rows: 4 }),
    defineField({ name: "featured", title: "Show on homepage", type: "boolean", initialValue: false }),
  ],
  preview: { select: { title: "name", subtitle: "credentials", media: "photo" } },
});
