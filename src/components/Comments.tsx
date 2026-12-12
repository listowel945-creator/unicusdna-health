import { getApprovedComments } from "@/lib/comments";
import { formatDate } from "@/lib/site";
import { CommentForm } from "./CommentForm";

export async function Comments({ slug }: { slug: string }) {
  const comments = await getApprovedComments(slug);
  return (
    <section aria-labelledby="comments" className="space-y-4">
      <h2 id="comments" className="text-xl font-extrabold">Comments {comments.length > 0 && <span className="text-slate-500">({comments.length})</span>}</h2>
      {comments.length === 0 && <p className="text-slate-600">No comments yet. Be the first to share your thoughts.</p>}
      <ul className="space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-sm"><strong>{c.display_name}</strong> <span className="text-slate-500">· {formatDate(c.created_at.slice(0, 10))}</span></p>
            <p className="mt-1 whitespace-pre-wrap text-slate-800">{c.body}</p>
          </li>
        ))}
      </ul>
      <CommentForm slug={slug} />
    </section>
  );
}
