import { BadgeCheck, Clock } from "lucide-react";
import type { ReviewInfo } from "@/content/types";
import { getPerson } from "@/content/people";
import { formatDate } from "@/lib/site";

export function ReviewBadge({ review }: { review: ReviewInfo }) {
  return review.reviewerId ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-fact">
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Medically reviewed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Awaiting review
    </span>
  );
}

export function ReviewBox({ review, authorId, publishedAt }: { review: ReviewInfo; authorId: string; publishedAt?: string }) {
  const author = getPerson(authorId);
  const reviewer = getPerson(review.reviewerId);
  return (
    <aside aria-label="Authorship and review" className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-sm sm:grid-cols-3">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Written by</p>
        <p className="mt-1 font-bold">{author?.name}</p>
        {author?.credentials && <p className="text-slate-600">{author.credentials}</p>}
      </div>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Clinical review</p>
        {reviewer ? (
          <>
            <p className="mt-1 font-bold text-fact">{reviewer.name}</p>
            <p className="text-slate-600">{reviewer.credentials} · {formatDate(review.reviewedAt)}</p>
          </>
        ) : (
          <p className="mt-1 font-bold text-amber-800">Awaiting clinical review</p>
        )}
      </div>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Dates</p>
        {publishedAt && <p className="mt-1">Published {formatDate(publishedAt)}</p>}
        <p className="text-slate-600">Next review {review.nextReviewDue ? formatDate(review.nextReviewDue) : "to be set"}</p>
      </div>
    </aside>
  );
}

export function MedicalDisclaimer() {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-slate-700">
      <p className="font-bold text-ink">This is general health information, not a diagnosis.</p>
      <p className="mt-1">
        Everyone is different. Do not start, stop or change any medicine without advice from a qualified health professional.
        If you feel very unwell, call <strong>112</strong> or go to the nearest hospital.
      </p>
    </aside>
  );
}
