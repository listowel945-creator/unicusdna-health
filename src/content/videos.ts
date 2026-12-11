import type { Video } from "./types";

// Placeholders for the 60-second video series. Add the YouTube video id in
// the CMS and the card becomes a playable, privacy-friendly embed.
export const videos: Video[] = [
  { slug: "check-your-blood-pressure", title: "Know your numbers: blood pressure in 60 seconds", summary: "What 140/90 means and where to get checked.", category: "cardiovascular-health", youtubeId: null, durationSeconds: 60, publishedAt: "2026-12-09" },
  { slug: "malaria-rdt-explained", title: "How a malaria rapid test works", summary: "A finger-prick, 15 minutes, and the right treatment.", category: "infectious-diseases", youtubeId: null, durationSeconds: 58, publishedAt: "2026-12-07" },
  { slug: "spot-fake-medicines", title: "4 ways to spot fake medicines", summary: "Packaging, seals, the Ghana FDA number and where you buy.", category: "pharmacy-medication-safety", youtubeId: null, durationSeconds: 60, publishedAt: "2026-12-05" },
  { slug: "ors-at-home", title: "Mixing ORS correctly at home", summary: "Diarrhoea in children: fluids first.", category: "maternal-child-health", youtubeId: null, durationSeconds: 55, publishedAt: "2026-12-03" },
  { slug: "salt-swap", title: "Cutting salt without losing flavour", summary: "Easy swaps for Ghanaian cooking.", category: "nutrition", youtubeId: null, durationSeconds: 60, publishedAt: "2026-12-01" },
  { slug: "talk-about-mental-health", title: "Starting a conversation about mental health", summary: "What to say when a friend is struggling.", category: "mental-health", youtubeId: null, durationSeconds: 60, publishedAt: "2026-11-29" },
];
