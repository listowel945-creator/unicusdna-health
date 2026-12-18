/**
 * Reads the video id out of any YouTube link a person is likely to paste:
 * the Share button (youtu.be/ID?si=...), the address bar (watch?v=ID),
 * Shorts, live streams, embeds and the mobile or music sites.
 * Returns null for anything that is not one video, such as a channel or playlist link.
 */
export function parseYouTube(url?: string | null): { id: string; isShort: boolean } | null {
  if (!url) return null;
  let u: URL;
  try {
    u = new URL(url.trim().startsWith("http") ? url.trim() : `https://${url.trim()}`);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m|music)\./, "");
  const isId = (s?: string | null) => (s && /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null);
  if (host === "youtu.be") {
    const id = isId(u.pathname.split("/")[1]);
    return id ? { id, isShort: false } : null;
  }
  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null;
  const v = isId(u.searchParams.get("v"));
  if (u.pathname === "/watch" && v) return { id: v, isShort: false };
  const [, kind, raw] = u.pathname.split("/");
  const id = isId(raw);
  if (id && ["shorts", "live", "embed", "v"].includes(kind)) return { id, isShort: kind === "shorts" };
  return null;
}

export const youtubeIdFrom = (url?: string | null) => parseYouTube(url)?.id ?? null;
