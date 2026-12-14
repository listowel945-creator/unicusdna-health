"use server";

import { createPublicClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { categories } from "@/content/categories";
import { allow, TOO_MANY } from "@/lib/rate-limit";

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
  const { error } = await createPublicClient().from("comments").insert({ content_slug: slug, display_name: name, email, body });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again later." };
  return { ok: true, message: "Thanks! Your comment will appear once a moderator has checked it." };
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
