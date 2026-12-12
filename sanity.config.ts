"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";

export default defineConfig({
  basePath: "/studio",
  title: "unicusdna editor",
  projectId: projectId || "missing",
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            S.documentTypeListItem("article").title("Articles"),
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
