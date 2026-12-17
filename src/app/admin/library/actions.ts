"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { FILE_TYPES, KINDS, LIBRARY_BUCKET, VISIBILITY, extOf } from "@/lib/library";
import { indexLibraryItem } from "@/lib/library-index";

export type UploadTicket = { path: string; token: string; contentType: string } | { error: string };

/** Step 1: checks the file and returns a one-time upload link, so the file goes straight to private storage. */
export async function startLibraryUpload(fileName: string): Promise<UploadTicket> {
  const { supabase } = await requireAdmin();
  const ext = extOf(fileName);
  const contentType = FILE_TYPES[ext];
  if (!contentType) return { error: "Upload a PDF, EPUB, Word (.doc/.docx), PowerPoint (.pptx) or .txt file." };
  const safe = fileName.replace(/\.[^.]+$/, "").normalize("NFKD").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "file";
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}-${safe}.${ext}`;
  const { data, error } = await supabase.storage.from(LIBRARY_BUCKET).createSignedUploadUrl(path);
  if (error || !data) {
    const hint = /not found/i.test(error?.message ?? "") ? " Run supabase/migrations/0003_reference_library.sql in Supabase first." : "";
    return { error: `Couldn't start the upload (${error?.message ?? "no data"}).${hint}` };
  }
  return { path: data.path, token: data.token, contentType };
}

const text = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max) || null;

/** Step 2: after the file is uploaded, saves its catalogue entry. */
export async function saveLibraryItem(fd: FormData): Promise<{ error?: string; info?: string }> {
  const { supabase } = await requireAdmin();
  const path = String(fd.get("path") ?? "");
  const title = text(fd, "title", 300);
  if (!path) return { error: "The file didn't upload." };
  // Only accept a path made by startLibraryUpload, so a tampered form can't point at (or delete) another file.
  if (!/^\d{4}\/[0-9a-f-]{36}-[\w-]{1,80}\.[a-z0-9]{2,5}$/i.test(path)) return { error: "The upload link was invalid. Please try again." };
  if (!title) return { error: "Add a title." };
  const kind = String(fd.get("kind"));
  const year = Number(fd.get("year"));
  const tags = [...new Set(String(fd.get("tags") ?? "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 20);
  const visibility = String(fd.get("visibility"));
  const useForAi = fd.get("use_for_ai") === "on";
  const { data: row, error } = await supabase.from("reference_items").insert({
    title,
    authors: text(fd, "authors", 500),
    edition: text(fd, "edition", 100),
    year: Number.isInteger(year) && year >= 1800 && year <= 2100 ? year : null,
    kind: KINDS.some(([k]) => k === kind) ? kind : "other",
    tags,
    doi_url: text(fd, "doi_url", 500),
    notes: text(fd, "notes", 5000),
    file_path: path,
    file_name: String(fd.get("file_name") ?? "").slice(0, 200) || path,
    file_size: Number(fd.get("file_size")) || null,
    mime_type: FILE_TYPES[extOf(path)] ?? null,
    summary: text(fd, "summary", 2000),
    visibility: VISIBILITY.some(([v]) => v === visibility) ? visibility : "private",
    use_for_ai: useForAi,
  }).select("id").single();
  if (error) {
    await supabase.storage.from(LIBRARY_BUCKET).remove([path]);
    return { error: `Couldn't save the entry (${error.message}).` };
  }
  revalidateTag("library", "max");
  revalidatePath("/admin/library");
  if (useForAi && row) {
    try {
      const n = await indexLibraryItem(supabase, row.id);
      return { info: `Ready for AI answers (${n.toLocaleString()} passages).` };
    } catch (e) {
      return { info: `Saved, but it couldn't be prepared for AI answers: ${e instanceof Error ? e.message : String(e)}` };
    }
  }
  return {};
}

/** Changes who can see an item and whether the AI assistant may use it. */
export async function updateLibraryItem(fd: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(fd.get("id"));
  const visibility = String(fd.get("visibility"));
  const useForAi = fd.get("use_for_ai") === "on";
  const patch: Record<string, unknown> = { use_for_ai: useForAi, summary: text(fd, "summary", 2000) };
  if (VISIBILITY.some(([v]) => v === visibility)) patch.visibility = visibility;
  await supabase.from("reference_items").update(patch).eq("id", id);
  const { data } = await supabase.from("reference_items").select("indexed_at").eq("id", id).single();
  if (useForAi && (!data?.indexed_at || fd.get("reindex") === "1")) {
    try { await indexLibraryItem(supabase, id); } catch { /* the error is saved on the item and shown in the list */ }
  }
  revalidateTag("library", "max");
  revalidatePath("/admin/library");
}

/** Deletes the catalogue entry and its file. */
export async function deleteLibraryItem(fd: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(fd.get("id"));
  const { data } = await supabase.from("reference_items").select("file_path").eq("id", id).single();
  if (data?.file_path) await supabase.storage.from(LIBRARY_BUCKET).remove([data.file_path]);
  await supabase.from("reference_items").delete().eq("id", id);
  revalidateTag("library", "max");
  revalidatePath("/admin/library");
}
