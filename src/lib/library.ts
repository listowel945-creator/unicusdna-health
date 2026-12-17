// Shared by the Reference Library page, its upload form and its server actions.
export const LIBRARY_BUCKET = "reference-library";

export const KINDS = [
  ["book", "Book"],
  ["article", "Article"],
  ["research_paper", "Research paper"],
  ["guideline", "Guideline"],
  ["other", "Other"],
] as const;
export type Kind = (typeof KINDS)[number][0];
export const kindLabel = (k: string) => KINDS.find(([v]) => v === k)?.[1] ?? k;

/** File types the bucket accepts, by extension (some browsers leave file.type empty for EPUB). */
export const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  epub: "application/epub+zip",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt: "text/plain",
};
export const ACCEPT = Object.keys(FILE_TYPES).map((e) => `.${e}`).join(",");
export const extOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

export function formatSize(bytes: number | null | undefined) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const VISIBILITY = [
  ["private", "Private (admins only)"],
  ["citation", "Public citation only (no file)"],
  ["public", "Public with download (open access only)"],
] as const;
export const visibilityLabel = (v: string) => VISIBILITY.find(([k]) => k === v)?.[1] ?? v;
export const AI_FILE_TYPES = ["pdf", "txt"];
