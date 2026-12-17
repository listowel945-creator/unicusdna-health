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

export type DiscussionComment = PublicComment & { parent_id: string | null; is_author: boolean };
export type DiscussionThread = DiscussionComment & { replies: DiscussionComment[] };

/** Comment key for a practice note, kept apart from article slugs. */
export const noteKey = (slug: string) => `note-${slug}`;

/** Visible comments on a practice note, grouped into top-level comments and their replies. */
export async function getDiscussion(slug: string): Promise<DiscussionThread[]> {
  "use cache";
  cacheLife("minutes");
  const key = noteKey(slug);
  cacheTag("comments", `comments:${key}`);
  if (!supabaseConfigured) return [];
  const { data, error } = await createPublicClient()
    .from("comments")
    .select("id, created_at, display_name, body, parent_id, is_author")
    .eq("content_slug", key)
    .eq("status", "approved")
    .order("created_at", { ascending: true })
    .limit(500);
  if (error || !data) return [];
  const top = data.filter((c) => !c.parent_id).map((c) => ({ ...c, replies: [] as DiscussionComment[] }));
  const byId = new Map(top.map((c) => [c.id, c]));
  for (const c of data) if (c.parent_id) byId.get(c.parent_id)?.replies.push(c);
  return top;
}
