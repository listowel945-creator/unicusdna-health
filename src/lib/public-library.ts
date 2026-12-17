import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/server";
import { supabaseConfigured } from "./supabase/env";

export type PublicReference = {
  id: string; title: string; authors: string | null; edition: string | null; year: number | null; kind: string;
  tags: string[]; doi_url: string | null; summary: string | null; visibility: "citation" | "public"; file_name: string; file_size: number | null;
};

/** References the admin chose to list publicly. Row Level Security returns nothing else. */
export async function getPublicLibrary(): Promise<PublicReference[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("library");
  if (!supabaseConfigured) return [];
  const { data } = await createPublicClient()
    .from("reference_items")
    .select("id, title, authors, edition, year, kind, tags, doi_url, summary, visibility, file_name, file_size")
    .in("visibility", ["citation", "public"])
    .order("title")
    .limit(1000);
  return (data ?? []) as PublicReference[];
}
