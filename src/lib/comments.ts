import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/server";
import { supabaseConfigured } from "./supabase/env";

export type PublicComment = { id: string; created_at: string; display_name: string; body: string };

export async function getApprovedComments(slug: string): Promise<PublicComment[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("comments", `comments:${slug}`);
  if (!supabaseConfigured) return [];
  const { data } = await createPublicClient()
    .from("comments")
    .select("id, created_at, display_name, body")
    .eq("content_slug", slug)
    .eq("status", "approved")
    .order("created_at", { ascending: true })
    .limit(200);
  return data ?? [];
}
