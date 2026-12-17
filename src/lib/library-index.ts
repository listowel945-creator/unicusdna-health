import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { LIBRARY_BUCKET, extOf } from "./library";

const CHUNK = 1800; // characters per passage (about 400 words)

type Page = { page: number | null; text: string };

async function extractPages(path: string, bytes: Uint8Array): Promise<Page[]> {
  const ext = extOf(path);
  if (ext === "pdf") {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(bytes);
    const { text } = await extractText(pdf, { mergePages: false });
    return text.map((t, i) => ({ page: i + 1, text: t }));
  }
  if (ext === "txt") return [{ page: null, text: new TextDecoder().decode(bytes) }];
  throw new Error("Only PDF and .txt files can be used for AI answers for now.");
}

/** Splits page text into ~CHUNK-sized passages on sentence or line breaks, keeping the starting page. */
function toChunks(pages: Page[]) {
  const out: { page: number | null; content: string }[] = [];
  let buf = "";
  let start: number | null = null;
  const flush = () => {
    const content = buf.replace(/\s+/g, " ").trim();
    if (content.length > 40) out.push({ page: start, content });
    buf = "";
    start = null;
  };
  for (const p of pages) {
    for (const part of p.text.split(/(?<=[.!?])\s+|\n{2,}/)) {
      if (!part.trim()) continue;
      if (start === null) start = p.page;
      buf += (buf ? " " : "") + part;
      if (buf.length >= CHUNK) flush();
    }
  }
  flush();
  return out;
}

/** Reads a library file, splits it into searchable passages and stores them. Returns the passage count. */
export async function indexLibraryItem(supabase: SupabaseClient, id: string) {
  const { data: item, error } = await supabase.from("reference_items").select("id, file_path").eq("id", id).single();
  if (error || !item) throw new Error(error?.message ?? "Item not found");
  try {
    const { data: blob, error: dlError } = await supabase.storage.from(LIBRARY_BUCKET).download(item.file_path);
    if (dlError || !blob) throw new Error(`Couldn't read the file (${dlError?.message ?? "empty"})`);
    const chunks = toChunks(await extractPages(item.file_path, new Uint8Array(await blob.arrayBuffer())));
    if (!chunks.length) throw new Error("No text found. Scanned books (images of pages) need OCR before the AI can read them.");
    await supabase.from("reference_chunks").delete().eq("item_id", id);
    for (let i = 0; i < chunks.length; i += 500) {
      const rows = chunks.slice(i, i + 500).map((c, j) => ({ item_id: id, chunk_index: i + j, page: c.page, content: c.content }));
      const { error: insError } = await supabase.from("reference_chunks").insert(rows);
      if (insError) throw new Error(`Couldn't save the text (${insError.message})`);
    }
    await supabase.from("reference_items").update({ indexed_at: new Date().toISOString(), index_error: null, chunk_count: chunks.length }).eq("id", id);
    return chunks.length;
  } catch (e) {
    const message = (e instanceof Error ? e.message : String(e)).slice(0, 300);
    await supabase.from("reference_items").update({ index_error: message, indexed_at: null, chunk_count: 0 }).eq("id", id);
    throw new Error(message);
  }
}
