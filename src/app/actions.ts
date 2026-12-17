"use server";

import { revalidateTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { createServiceClient, serviceConfigured } from "@/lib/supabase/service";
import { supabaseConfigured } from "@/lib/supabase/env";
import { categories } from "@/content/categories";
import { allow, allowGlobal, visitorId, TOO_MANY } from "@/lib/rate-limit";
import { getPracticeNote } from "@/lib/cms";

export type FormState = { ok: boolean; message: string } | null;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const looksLikeContactDetails = (s: string) => /(\+?\d[\d\s-]{8,}\d)|([\w.+-]+@[\w-]+\.[\w.]+)/.test(s);

export async function submitQuestion(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "website")) return { ok: true, message: "Thank you." }; // spam trap
  if (!(await allow("question", 5, 10 * 60_000))) return { ok: false, message: TOO_MANY };
  const category = str(fd, "category");
  const question = str(fd, "question");
  const age = str(fd, "age_range");
  if (!categories.some((c) => c.slug === category)) return { ok: false, message: "Please choose a topic." };
  if (question.length < 15 || question.length > 1000) return { ok: false, message: "Please write between 15 and 1,000 characters." };
  if (looksLikeContactDetails(question)) return { ok: false, message: "Please remove phone numbers or email addresses, so your question stays anonymous." };
  if (fd.get("consent") !== "on") return { ok: false, message: "Please tick the box to confirm you understand how questions are used." };
  if (!supabaseConfigured) return { ok: true, message: "Thank you. (Preview mode: the database isn't connected yet, so this question was not stored.)" };

  const { error } = await createPublicClient().from("questions").insert({ category, question, age_range: age || null });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again later." };
  return { ok: true, message: "Thank you, your question has been received. We can't reply to everyone, but selected questions are answered publicly without your name." };
}

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "website")) return { ok: true, message: "Thanks." };
  if (!(await allow("contact", 5, 10 * 60_000))) return { ok: false, message: TOO_MANY };
  const name = str(fd, "name");
  const email = str(fd, "email");
  const reason = str(fd, "reason") || "General enquiry";
  const message = str(fd, "message");
  if (!name || name.length > 120) return { ok: false, message: "Please add your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please add a valid email address." };
  if (message.length < 5 || message.length > 4000) return { ok: false, message: "Please write a message (up to 4,000 characters)." };
  if (!supabaseConfigured) return { ok: true, message: "Thanks. (Preview mode: the database isn't connected yet, so this message was not stored.)" };

  const { error } = await createPublicClient().from("contact_messages").insert({ name, email, reason, message });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please email us instead." };
  return { ok: true, message: "Thanks, we'll be in touch." };
}

export async function submitComment(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "website")) return { ok: true, message: "Thanks." };
  if (!(await allow("comment", 8, 10 * 60_000))) return { ok: false, message: TOO_MANY };
  const slug = str(fd, "slug");
  const name = str(fd, "display_name");
  const email = str(fd, "email");
  const body = str(fd, "body");
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return { ok: false, message: "Something went wrong. Please refresh and try again." };
  if (name.length < 2 || name.length > 60) return { ok: false, message: "Please add a display name (2 to 60 characters)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please add a valid email address. It is never shown." };
  if (body.length < 2 || body.length > 2000) return { ok: false, message: "Please write a comment of up to 2,000 characters." };
  if (!supabaseConfigured) return { ok: true, message: "Thanks! (Preview mode: comments aren't stored yet.)" };
  if (!serviceConfigured) return { ok: false, message: COMMENTS_OFF };
  // Comments are saved with the server key only, after the checks above (the public key can't add them).
  const { error } = await createServiceClient().from("comments").insert({ content_slug: slug, display_name: name, email, body, status: "pending" });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again later." };
  return { ok: true, message: "Thanks! Your comment will appear once a moderator has checked it." };
}

const COMMENTS_OFF = "Comments aren't available right now. Please try again later.";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A comment or reply on a practice note. These go live at once; the owner reviews afterwards. */
export async function submitDiscussionComment(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "website")) return { ok: true, message: "Thanks." };
  if (!(await allow("comment", 8, 10 * 60_000))) return { ok: false, message: TOO_MANY };
  const slug = str(fd, "slug");
  const parentId = str(fd, "parent_id") || null;
  const name = str(fd, "display_name");
  const email = str(fd, "email");
  const body = str(fd, "body");
  if (!/^[a-z0-9-]{1,120}$/.test(slug) || (parentId && !UUID.test(parentId))) return { ok: false, message: "Something went wrong. Please refresh and try again." };
  if (name.length < 2 || name.length > 60) return { ok: false, message: "Please add a display name (2 to 60 characters)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please add a valid email address. It is never shown." };
  if (body.length < 2 || body.length > 2000) return { ok: false, message: "Please write a comment of up to 2,000 characters." };
  if (looksLikeContactDetails(body)) return { ok: false, message: "Please remove phone numbers or email addresses. This keeps you and others safe." };
  if (fd.get("confirm") !== "on") return { ok: false, message: "Please tick the box to confirm your comment doesn't identify anyone." };
  if (!supabaseConfigured) return { ok: true, message: "Thanks! (Preview mode: comments aren't stored yet.)" };
  if (!serviceConfigured) return { ok: false, message: COMMENTS_OFF };
  const note = await getPracticeNote(slug);
  if (!note || !note.discussionOpen) return { ok: false, message: "Comments are closed on this note." };
  const key = `note-${slug}`;
  const { error } = await createServiceClient().from("comments").insert({ content_slug: key, parent_id: parentId, display_name: name, email, body, status: "approved" });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again later." };
  revalidateTag(`comments:${key}`, { expire: 0 });
  return { ok: true, message: "Thanks! Your comment is now live." };
}

/** Flags a comment for the owner. Three reports hide it until reviewed. */
export async function reportComment(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await allow("report", 10, 10 * 60_000))) return { ok: false, message: TOO_MANY };
  const id = str(fd, "id");
  const slug = str(fd, "slug");
  const reason = str(fd, "reason").slice(0, 300) || "No reason given";
  if (!UUID.test(id) || !/^[a-z0-9-]{1,120}$/.test(slug)) return { ok: false, message: "Something went wrong." };
  if (!supabaseConfigured) return { ok: true, message: "Thanks, reported. (Preview mode)" };
  if (!serviceConfigured) return { ok: false, message: "Reporting isn't available right now. Please use the contact page." };
  // Each visitor counts once per comment, so one person can't hide a comment alone.
  const { error } = await createServiceClient().rpc("report_comment", { p_id: id, p_reason: reason, p_reporter: await visitorId() });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again later." };
  revalidateTag(`comments:note-${slug}`, { expire: 0 });
  return { ok: true, message: "Thanks, the pharmacist has been told and will review it." };
}

export async function subscribe(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "website")) return { ok: true, message: "Thanks!" };
  if (!(await allow("subscribe", 5, 10 * 60_000))) return { ok: false, message: TOO_MANY };
  const email = str(fd, "email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { ok: false, message: "Please enter a valid email address." };
  if (!supabaseConfigured) return { ok: true, message: "Thanks! (Preview mode: sign-ups aren't stored yet.)" };
  const { error } = await createPublicClient().from("newsletter_subscribers").insert({ email, source: str(fd, "source").slice(0, 60) || null });
  // 23505 = already subscribed; treat as success without revealing it.
  if (error && error.code !== "23505") return { ok: false, message: "Sorry, something went wrong. Please try again later." };
  return { ok: true, message: "You're subscribed. Look out for your first weekly health digest." };
}

export async function recordView(path: string) {
  if (!supabaseConfigured || typeof path !== "string" || !path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/studio")) return;
  if (!(await allow("view", 60, 60_000))) return;
  await createPublicClient().rpc("record_view", { p_path: path.slice(0, 200) });
}

export type AskAiState = { question?: string; answer?: string; sources?: { n: number; title: string; detail: string; page: number | null }[]; urgent?: boolean; error?: string } | null;

const DAY = 24 * 60 * 60_000;
const AI_PER_VISITOR_PER_DAY = 20;
const AI_DAILY_LIMIT = Math.max(1, Number(process.env.AI_DAILY_LIMIT) || 200);

/** Instant answer from the reference library (see src/lib/assistant.ts). */
export async function askAssistant(_prev: AskAiState, fd: FormData): Promise<AskAiState> {
  const { answerQuestion, assistantConfigured } = await import("@/lib/assistant");
  const question = String(fd.get("question") ?? "").trim();
  if (String(fd.get("website") ?? "")) return { error: "Something went wrong. Please try again." };
  if (!assistantConfigured) return { question, error: "Instant answers aren't switched on yet. Please send your question to our pharmacist below." };
  if (question.length < 10) return { question, error: "Please write your question in a little more detail." };
  if (question.length > 1000) return { question, error: "Please keep your question under 1,000 characters." };
  // Each answer costs money, so limit per visitor and in total per day before calling the AI.
  if (!(await allow("ask-ai", 6, 10 * 60_000)) || !(await allow("ask-ai-day", AI_PER_VISITOR_PER_DAY, DAY))) return { question, error: TOO_MANY };
  if (!(await allowGlobal("ask-ai-day", AI_DAILY_LIMIT, DAY))) return { question, error: "Instant answers have reached today's limit. Please send your question to our pharmacist below, or try again tomorrow." };
  try {
    return { question, ...(await answerQuestion(question)) };
  } catch (e) {
    console.error("askAssistant failed", e);
    return { question, error: "Sorry, the assistant couldn't answer just now. Please try again in a minute, or send your question to our pharmacist below." };
  }
}
