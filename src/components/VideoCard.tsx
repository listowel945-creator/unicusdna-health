"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { Video } from "@/content/types";
import { getCategory } from "@/content/categories";

// Privacy-friendly "lite" embed: nothing loads from YouTube until the reader
// taps play, which saves mobile data.
export function VideoCard({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const cat = getCategory(video.category);
  return (
    <article id={video.slug} className="group scroll-mt-24 overflow-hidden rounded-2xl bg-ink-800 text-white shadow-sm">
      <div className="relative aspect-[9/16] max-h-[420px] w-full overflow-hidden bg-ink">
        {playing && video.youtubeId ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1`}
            title={video.title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => video.youtubeId && setPlaying(true)}
            className="dna-grid absolute inset-0 flex flex-col items-center justify-center gap-3"
            aria-label={video.youtubeId ? `Play video: ${video.title}` : `${video.title} (coming soon)`}
            disabled={!video.youtubeId}
          >
            {video.youtubeId && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-70" />
            )}
            <span className="helix-gradient relative flex h-16 w-16 items-center justify-center rounded-full shadow-lg shadow-helix/40 transition group-hover:scale-105">
              <Play className="ml-1 h-7 w-7 fill-white text-white" aria-hidden="true" />
            </span>
            {!video.youtubeId && <span className="relative font-mono text-xs uppercase tracking-widest text-pulse">Coming soon</span>}
          </button>
        )}
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/60 px-2 py-0.5 font-mono text-xs">
          {Math.floor(video.durationSeconds / 60)}:{String(video.durationSeconds % 60).padStart(2, "0")}
        </span>
      </div>
      <div className="space-y-1 p-4">
        <p className="font-mono text-[11px] uppercase tracking-wider text-pulse">{cat?.name}</p>
        <h3 className="font-bold leading-snug">{video.title}</h3>
        <p className="text-sm text-white/70">{video.summary}</p>
      </div>
    </article>
  );
}
