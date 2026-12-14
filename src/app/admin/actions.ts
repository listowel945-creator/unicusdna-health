"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "next-sanity";
import { createAuthClient } from "@/lib/supabase/server";
import { supabaseConfigured, supabaseUrl } from "@/lib/supabase/env";
import { requireAdmin } from "@/lib/admin";
import { apiVersion, dataset, projectId, sanityConfigured } from "@/sanity/env";
import { toPortableText } from "@/lib/portable";
import * as sample from "@/content/sample";

export type LoginState = { error: string } | null;

export async function signIn(_prev: LoginState, fd: FormData): Promise<LoginState> {
  if (!supabaseConfigured) return { error: "The database isn't connected yet. Follow SETUP.md to add your Supabase keys." };
  const supabase = await createAuthClient();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const { error } = await supabase.auth.signInWithPassword({ email, password: String(fd.get("password") ?? "") });
  if (error) {
    // Name the Supabase project the site is connected to, so a mismatch is easy to spot.
    const project = supabaseUrl.match(/^https:\/\/([a-z0-9]+)\./)?.[1] ?? supabaseUrl;
    const where = ` (site is connected to Supabase project ${project}; database said: "${error.message}")`;
    if (/confirm/i.test(error.message)) return { error: "This account hasn't been confirmed. In Supabase → Authentication → Users, open the user and confirm it (or recreate it with 'Auto confirm user' ticked)." + where };
    if (/api key|apikey|jwt|unauthori[sz]ed/i.test(error.message)) return { error: "The site's Supabase key is wrong. In Vercel, set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) to the key from this project's Supabase → Project Settings → API Keys, then redeploy." + where };
    if (/invalid login credentials/i.test(error.message)) return { error: "Email or password is incorrect. Check the user exists in Supabase → Authentication → Users." + where };
    return { error: "Sign-in failed" + where };
  }
  redirect("/admin");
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
  const status = String(fd.get("status"));
  if (status === "delete") await supabase.from("comments").delete().eq("id", String(fd.get("id")));
  else if (["approved", "rejected", "pending"].includes(status)) await supabase.from("comments").update({ status }).eq("id", String(fd.get("id")));
  revalidateTag("comments", "max");
  revalidatePath("/admin/comments");
}

export async function setMessageStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const status = String(fd.get("status"));
  if (["new", "replied", "archived"].includes(status)) await supabase.from("contact_messages").update({ status }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/messages");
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
  const refs = (list: { label: string; url: string }[]) => list.map((r) => ({ _type: "reference", _key: k(), ...r }));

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
  await tx.commit();
  revalidateTag("cms", "max");
  redirect("/admin?import=done");
}

export async function setSubscriberStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const unsubscribed = String(fd.get("unsubscribed")) === "true";
  await supabase.from("newsletter_subscribers").update({ unsubscribed }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/subscribers");
}
