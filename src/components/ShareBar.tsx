"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Link2, MessageCircle } from "lucide-react";

const KEY = "unicusdna:bookmarks";

export function readBookmarks(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}

export function ShareBar({ title, slug, saveable = true }: { title: string; slug: string; saveable?: boolean }) {
  const [url, setUrl] = useState("");
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(window.location.href);
    setSaved(readBookmarks().includes(slug));
  }, [slug]);

  const toggleSave = () => {
    const current = readBookmarks();
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    localStorage.setItem(KEY, JSON.stringify(next));
    setSaved(next.includes(slug));
  };

  const enc = encodeURIComponent;
  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, primary: true },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { name: "X", href: `https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold ${
            l.primary ? "bg-[#075E54] text-white hover:bg-[#054a42]" : "border border-slate-300 bg-white hover:border-helix hover:text-helix"
          }`}
        >
          {l.primary && <MessageCircle className="h-4 w-4" aria-hidden="true" />}
          {l.primary ? "Share on WhatsApp" : l.name}
        </a>
      ))}
      <button
        type="button"
        onClick={async () => { await navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold hover:border-helix hover:text-helix"
      >
        <Link2 className="h-4 w-4" aria-hidden="true" /> {copied ? "Copied" : "Copy link"}
      </button>
      {saveable && <button
        type="button"
        onClick={toggleSave}
        aria-pressed={saved}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold hover:border-helix hover:text-helix"
      >
        {saved ? <BookmarkCheck className="h-4 w-4 text-helix" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
        {saved ? "Saved" : "Save"}
      </button>}
    </div>
  );
}
