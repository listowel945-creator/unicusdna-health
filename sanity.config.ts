"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { sitePath } from "./src/sanity/siteUrl";
import { viewOnSite } from "./src/sanity/viewOnSite";
import { DraftPreview } from "./src/sanity/components/DraftPreview";

// Types that get a "Preview" tab showing the unpublished draft.
const previewTypes = ["article", "practiceNote", "video", "myth"];

export default defineConfig({
  basePath: "/studio",
  title: "unicusdna editor",
  projectId: projectId || "missing",
  dataset,
  schema: { types: schemaTypes },
  document: {
    // Adds "View on site" next to Publish, and "Open preview" in the ⋯ menu.
    actions: (prev, ctx) => (sitePath({ _type: ctx.schemaType }) ? [...prev, viewOnSite] : prev),
    productionUrl: async (prev, { document }) => {
      const path = sitePath(document as Parameters<typeof sitePath>[0]);
      return path && typeof window !== "undefined" ? `${window.location.origin}${path}` : prev;
    },
  },
  plugins: [
    structureTool({
      defaultDocumentNode: (S, { schemaType }) =>
        previewTypes.includes(schemaType) ? S.document().views([S.view.form(), S.view.component(DraftPreview).title("Preview")]) : S.document(),
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            S.documentTypeListItem("article").title("Articles"),
            S.documentTypeListItem("practiceNote").title("Practice notes"),
            S.documentTypeListItem("video").title("Videos"),
            S.documentTypeListItem("myth").title("Myth busters"),
            S.documentTypeListItem("medicineGuide").title("Medicine guides"),
            S.documentTypeListItem("qanda").title("Published Q&As"),
            S.divider(),
            S.documentTypeListItem("person").title("Authors & reviewers"),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
