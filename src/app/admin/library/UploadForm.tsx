"use client";

import { useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";
import { ACCEPT, KINDS, LIBRARY_BUCKET, VISIBILITY, formatSize } from "@/lib/library";
import { saveLibraryItem, startLibraryUpload } from "./actions";

const field = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2";

export function UploadForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<{ busy?: boolean; error?: string; done?: string }>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file");
    if (!(file instanceof File) || !file.size) return setStatus({ error: "Choose a file to upload." });
    setStatus({ busy: true });
    try {
      const ticket = await startLibraryUpload(file.name);
      if ("error" in ticket) return setStatus({ error: ticket.error });
      const storage = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } }).storage;
      const { error } = await storage.from(LIBRARY_BUCKET).uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: ticket.contentType });
      if (error) {
        const tooBig = /size|large|413/i.test(error.message);
        return setStatus({ error: tooBig ? `This file (${formatSize(file.size)}) is over your Supabase upload limit. On the free plan the limit is 50 MB per file: split the book into parts, or raise the limit in Supabase → Storage → Settings (Pro plan).` : `Upload failed (${error.message}).` });
      }
      fd.delete("file");
      fd.set("path", ticket.path);
      fd.set("file_name", file.name);
      fd.set("file_size", String(file.size));
      const saved = await saveLibraryItem(fd);
      if (saved.error) return setStatus({ error: saved.error });
      formRef.current?.reset();
      setStatus({ done: `Added "${fd.get("title")}". ${saved.info ?? ""}`.trim() });
    } catch (err) {
      setStatus({ error: `Upload failed (${err instanceof Error ? err.message : String(err)}).` });
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2 text-sm font-bold">File (PDF, EPUB, Word, PowerPoint or text)
        <input name="file" type="file" accept={ACCEPT} required className={field} />
      </label>
      <label className="sm:col-span-2 text-sm font-bold">Title
        <input name="title" required maxLength={300} placeholder="e.g. Pharmacotherapy: A Pathophysiologic Approach" className={field} />
      </label>
      <label className="text-sm font-bold">Authors / editors
        <input name="authors" maxLength={500} placeholder="e.g. DiPiro JT, Yee GC, et al." className={field} />
      </label>
      <label className="text-sm font-bold">Type
        <select name="kind" defaultValue="book" className={field}>
          {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <label className="text-sm font-bold">Edition
        <input name="edition" maxLength={100} placeholder="e.g. 12th" className={field} />
      </label>
      <label className="text-sm font-bold">Year
        <input name="year" type="number" min={1800} max={2100} placeholder="e.g. 2023" className={field} />
      </label>
      <label className="text-sm font-bold">Tags <span className="font-normal text-slate-500">(comma separated)</span>
        <input name="tags" maxLength={500} placeholder="e.g. cardiology, hypertension" className={field} />
      </label>
      <label className="text-sm font-bold">DOI or link
        <input name="doi_url" maxLength={500} placeholder="e.g. 10.1036/... or https://..." className={field} />
      </label>
      <label className="sm:col-span-2 text-sm font-bold">Public summary <span className="font-normal text-slate-500">(shown on the public Library page if you list it)</span>
        <textarea name="summary" rows={2} maxLength={2000} placeholder="One or two lines on what this covers and who it's for" className={field} />
      </label>
      <label className="sm:col-span-2 text-sm font-bold">Private notes <span className="font-normal text-slate-500">(admins only)</span>
        <textarea name="notes" rows={3} maxLength={5000} placeholder="Key chapters, why it's useful, access details…" className={field} />
      </label>
      <label className="text-sm font-bold">Who can see it
        <select name="visibility" defaultValue="private" className={field}>
          {VISIBILITY.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <span className="mt-1 block font-normal text-slate-500">Copyrighted books (e.g. DiPiro): private or citation only. Download only for open-access material you&apos;re allowed to share (NICE, WHO, open papers).</span>
      </label>
      <label className="flex items-start gap-3 self-start pt-6 text-sm">
        <input type="checkbox" name="use_for_ai" className="mt-1 h-5 w-5 accent-helix" />
        <span><strong>Use for AI answers</strong> on the Ask page (PDF or .txt). Check your licence allows it; the AI only paraphrases and cites.</span>
      </label>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
        <button disabled={status.busy} className="rounded-full bg-helix px-5 py-2.5 font-bold text-white hover:bg-helix-600 disabled:opacity-60">
          {status.busy ? "Uploading… large books can take a few minutes" : "Upload to library"}
        </button>
        {status.error && <p role="alert" className="text-sm font-semibold text-myth">{status.error}</p>}
        {status.done && <p role="status" className="text-sm font-semibold text-fact">{status.done}</p>}
      </div>
    </form>
  );
}
