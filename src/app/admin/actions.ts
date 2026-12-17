"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { createClient } from "next-sanity";
import { createAuthClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { allow } from "@/lib/rate-limit";
import { requireAdmin } from "@/lib/admin";
import { apiVersion, dataset, projectId, sanityConfigured } from "@/sanity/env";
import { toPortableText } from "@/lib/portable";
import * as sample from "@/content/sample";

export type LoginState = { error: string } | null;

export async function signIn(_prev: LoginState, fd: FormData): Promise<LoginState> {
  if (!supabaseConfigured) return { error: "The database isn't connected yet. Follow SETUP.md to add your Supabase keys." };
  if (!(await allow("sign-in", 10, 15 * 60_000))) return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
  const supabase = await createAuthClient();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const { error } = await supabase.auth.signInWithPassword({ email, password: String(fd.get("password") ?? "") });
  if (error) {
    if (/confirm/i.test(error.message)) return { error: "This account hasn't been confirmed. In Supabase → Authentication → Users, open the user and confirm it." };
    if (/invalid login credentials/i.test(error.message)) return { error: "Email or password is incorrect." };
    if (/rate|too many/i.test(error.message)) return { error: "Too many sign-in attempts. Please wait a few minutes and try again." };
    return { error: `Sign-in failed (${error.message}).` };
  }
  // /admin asks for the authenticator code next, if two-step sign-in is set up.
  redirect("/admin");
}

const CODE = /^\d{6}$/;
const codeFrom = (fd: FormData) => String(fd.get("code") ?? "").replace(/\s/g, "");

/** Second step of sign-in: the 6-digit code from the authenticator app. */
export async function verifyCode(_prev: LoginState, fd: FormData): Promise<LoginState> {
  if (!(await allow("mfa-verify", 10, 10 * 60_000))) return { error: "Too many attempts. Please wait 10 minutes and try again." };
  const code = codeFrom(fd);
  if (!CODE.test(code)) return { error: "Enter the 6-digit code from your authenticator app." };
  const supabase = await createAuthClient();
  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp[0];
  if (listError || !factor) redirect("/admin/login");
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
  if (error) return { error: "That code didn't work. Codes change every 30 seconds, so try the newest one." };
  redirect("/admin");
}

export type EnrolState = { factorId?: string; qr?: string; secret?: string; error?: string; done?: boolean } | null;

/** One form drives set-up: the first press makes a QR code, the second checks the code. */
export async function enrolStep(prev: EnrolState, fd: FormData): Promise<EnrolState> {
  return fd.has("code") && prev?.factorId ? confirmEnrol(prev, fd) : startEnrol();
}

/** Starts setting up an authenticator app: returns a QR code to scan. */
async function startEnrol(): Promise<EnrolState> {
  const { supabase } = await requireAdmin();
  // Clear any half-finished set-up so a fresh QR code can be made.
  const { data: existing } = await supabase.auth.mfa.listFactors();
  for (const f of existing?.all ?? []) if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Authenticator ${new Date().toISOString().slice(0, 16)}`, issuer: "UnicusDNA admin" });
  if (error || !data) return { error: `Couldn't start set-up (${error?.message ?? "no data"}). In Supabase → Authentication → Multi-Factor, check that "Authenticator app (TOTP)" is enabled.` };
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

/** Finishes set-up: checks the first code from the app, which switches two-step sign-in on. */
async function confirmEnrol(prev: EnrolState, fd: FormData): Promise<EnrolState> {
  const factorId = prev?.factorId;
  if (!factorId) return startEnrol();
  const { supabase } = await requireAdmin();
  const code = codeFrom(fd);
  if (!CODE.test(code)) return { ...prev, error: "Enter the 6-digit code shown in your authenticator app." };
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { ...prev, error: "That code didn't work. Check the time on your phone is set automatically, then try the newest code." };
  revalidatePath("/admin/security");
  return { done: true, error: "" };
}

/** Turns two-step sign-in off (only possible after entering a code this session). */
export async function removeFactor(fd: FormData) {
  const { supabase, mfaOn } = await requireAdmin();
  if (!mfaOn) return;
  await supabase.auth.mfa.unenroll({ factorId: String(fd.get("factorId")) });
  revalidatePath("/admin/security");
  redirect("/admin/security?removed=1");
}

export async function signOut() {
  const supabase = await createAuthClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

const QUESTION_STATUSES = ["new", "in_review", "answered", "published", "declined"];
export async function setQuestionStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const status = String(fd.get("status"));
  if (!QUESTION_STATUSES.includes(status)) return;
  await supabase.from("questions").update({ status, admin_notes: String(fd.get("notes") ?? "") || null }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/questions");
}

export async function setCommentStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (status === "delete") await supabase.from("comments").delete().eq("id", id);
  else if (status === "approved") {
    // Approving (or keeping) a comment also clears any reports against it.
    await supabase.from("comments").update({ status, report_count: 0 }).eq("id", id);
    await supabase.from("comment_reports").delete().eq("comment_id", id);
  } else if (["rejected", "pending"].includes(status)) await supabase.from("comments").update({ status }).eq("id", id);
  revalidateTag("comments", "max");
  revalidatePath("/admin/comments");
}

/** The owner's reply in a practice-note discussion: shown at once with an author badge. */
export async function replyAsAuthor(fd: FormData) {
  const { supabase, email } = await requireAdmin();
  const parentId = String(fd.get("parent_id") ?? "");
  const slug = String(fd.get("content_slug") ?? "");
  const body = String(fd.get("body") ?? "").trim();
  const name = String(fd.get("display_name") ?? "").trim() || "UnicusDNA Pharmacist";
  if (!slug.startsWith("note-") || body.length < 2 || body.length > 2000 || name.length > 60) return;
  const { error } = await supabase.from("comments").insert({
    content_slug: slug, parent_id: parentId || null, display_name: name, email, body, status: "approved", is_author: true,
  });
  if (error) redirect(`/admin/comments?${new URLSearchParams({ error: error.message.slice(0, 200) })}`);
  revalidateTag(`comments:${slug}`, { expire: 0 });
  revalidatePath("/admin/comments");
}

export async function setMessageStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const status = String(fd.get("status"));
  if (["new", "replied", "archived"].includes(status)) await supabase.from("contact_messages").update({ status }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/messages");
}

/** Clears the site's content cache so anything just published in Sanity shows straight away. */
export async function refreshSiteContent(): Promise<void> {
  await requireAdmin();
  updateTag("cms");
  redirect("/admin?refreshed=1");
}

/** Copies the bundled sample content into Sanity so it can be edited there. */
export async function importStarterContent(): Promise<void> {
  await requireAdmin();
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!sanityConfigured || !token) redirect("/admin?import=missing-token");
  const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false });
  const tx = client.transaction();
  const personId = (id: string) => `person-${id}`;
  const ref = (id: string) => ({ _type: "reference", _ref: personId(id) });
  const k = () => Math.random().toString(36).slice(2, 10);
  const refs = (list: { label: string; url: string }[]) => list.map((r) => ({ _type: "sourceReference", _key: k(), ...r }));

  for (const p of sample.people) {
    tx.createIfNotExists({ _id: personId(p.id), _type: "person", name: p.name, slug: { _type: "slug", current: p.id }, credentials: p.credentials, role: p.role, registration: p.registration, bio: p.bio, canReview: !!p.canReview, featured: !!p.featured });
  }
  for (const a of sample.articles) {
    tx.createIfNotExists({
      _id: `article-${a.slug}`, _type: "article", title: a.title, slug: { _type: "slug", current: a.slug }, summary: a.summary, category: a.category, tags: a.tags,
      body: toPortableText(a.body), isClinical: true, author: ref(a.author?.id ?? "editorial-team"), review: { _type: "review" }, references: refs(a.references),
      publishedAt: `${a.publishedAt}T08:00:00Z`, featured: !!a.featured, trending: !!a.trending, readMinutes: a.readMinutes,
    });
  }
  for (const v of sample.videos) {
    tx.createIfNotExists({ _id: `video-${v.slug}`, _type: "video", title: v.title, slug: { _type: "slug", current: v.slug }, summary: v.summary, category: v.category, durationSeconds: v.durationSeconds, publishedAt: `${v.publishedAt}T08:00:00Z` });
  }
  for (const m of sample.myths) {
    tx.createIfNotExists({ _id: `myth-${m.slug}`, _type: "myth", claim: m.claim, slug: { _type: "slug", current: m.slug }, verdict: m.verdict, explanation: m.explanation, category: m.category, references: refs(m.references), publishedAt: "2026-12-01T08:00:00Z" });
  }
  for (const m of sample.medicines) {
    tx.createIfNotExists({
      _id: `medicine-${m.slug}`, _type: "medicineGuide", name: m.name, slug: { _type: "slug", current: m.slug }, alsoKnownAs: m.alsoKnownAs, usedFor: m.usedFor,
      howToTake: m.howToTake, sideEffects: m.sideEffects, cautions: m.cautions, seekHelp: m.seekHelp, author: ref("founder"), review: { _type: "review" }, references: refs(m.references),
    });
  }
  for (const q of sample.qanda) {
    tx.createIfNotExists({ _id: `qanda-${q.slug}`, _type: "qanda", question: q.question, slug: { _type: "slug", current: q.slug }, askedBy: q.askedBy, answer: q.answer, category: q.category });
  }
  try {
    await tx.commit();
  } catch (e) {
    // Show Sanity's own message (for example a token without write access) instead of a blank error page.
    const detail = (e instanceof Error ? e.message : String(e)).slice(0, 300);
    redirect(`/admin?${new URLSearchParams({ import: "error", detail })}`);
  }
  revalidateTag("cms", "max");
  redirect("/admin?import=done");
}

export async function setSubscriberStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const unsubscribed = String(fd.get("unsubscribed")) === "true";
  await supabase.from("newsletter_subscribers").update({ unsubscribed }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/subscribers");
}

export async function setAnswerStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const status = String(fd.get("status"));
  if (!["new", "reviewed", "needs_follow_up"].includes(status)) return;
  await supabase.from("ai_answers").update({ status, admin_notes: String(fd.get("notes") ?? "").slice(0, 5000) || null }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/answers");
}
