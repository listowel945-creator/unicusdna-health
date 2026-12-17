import { BadgeCheck } from "lucide-react";
import { getDiscussion, type DiscussionComment } from "@/lib/comments";
import { formatDate } from "@/lib/site";
import { DiscussionForm } from "./DiscussionForm";
import { ReportButton } from "./ReportButton";

function CommentBody({ c, slug }: { c: DiscussionComment; slug: string }) {
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-2 text-sm">
        <strong>{c.display_name}</strong>
        {c.is_author && (
          <span className="inline-flex items-center gap-1 rounded-full bg-helix-50 px-2 py-0.5 text-xs font-bold text-helix">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Pharmacist (author)
          </span>
        )}
        <span className="text-slate-500">· {formatDate(c.created_at.slice(0, 10))}</span>
      </p>
      <p className="mt-1 whitespace-pre-wrap text-slate-800">{c.body}</p>
      {!c.is_author && <div className="mt-2"><ReportButton id={c.id} slug={slug} /></div>}
    </>
  );
}

export async function Discussion({ slug, open }: { slug: string; open: boolean }) {
  const threads = await getDiscussion(slug);
  const count = threads.reduce((n, t) => n + 1 + t.replies.length, 0);
  return (
    <section aria-labelledby="discussion" className="space-y-4">
      <h2 id="discussion" className="text-xl font-extrabold">Discussion {count > 0 && <span className="text-slate-500">({count})</span>}</h2>
      <p className="text-sm text-slate-600">
        Share your own experience or questions about the topic, and be kind. Never post details that could identify a patient, yourself or anyone else.
      </p>
      {threads.length === 0 && <p className="text-slate-600">{open ? "No comments yet. Start the conversation." : "No comments."}</p>}
      <ul className="space-y-3">
        {threads.map((t) => (
          <li key={t.id} className={`rounded-2xl border p-4 ${t.is_author ? "border-helix/30 bg-helix-50/40" : "border-slate-200 bg-white"}`}>
            <CommentBody c={t} slug={slug} />
            {t.replies.length > 0 && (
              <ul className="mt-3 space-y-3 border-l-2 border-slate-200 pl-4">
                {t.replies.map((r) => (
                  <li key={r.id} className={r.is_author ? "rounded-xl bg-helix-50/60 p-3" : ""}><CommentBody c={r} slug={slug} /></li>
                ))}
              </ul>
            )}
            {open && <div className="mt-3"><DiscussionForm slug={slug} parentId={t.id} compact /></div>}
          </li>
        ))}
      </ul>
      {open ? <DiscussionForm slug={slug} /> : <p className="rounded-2xl bg-slate-100 p-4 text-sm font-semibold text-slate-700">Comments are closed on this note.</p>}
    </section>
  );
}
