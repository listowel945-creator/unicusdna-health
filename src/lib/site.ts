export const site = {
  name: "unicusdna",
  displayName: "UnicusDNA",
  tagline: "Health, decoded.",
  description:
    "Clear, evidence-based health information for Ghana and Africa: reviewed articles, 60-second videos, myth busters and medication safety guides.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  // Search engines stay out until launch. Set ALLOW_INDEXING=true in Vercel at Stage 6.
  allowIndexing: process.env.ALLOW_INDEXING === "true",
  // Placeholders: set real values in the CMS / environment before launch.
  email: "hello@example.com",
  whatsappNumber: "", // international format without +, e.g. 233XXXXXXXXX
  emergencyNumber: "112",
  social: [
    { name: "YouTube", href: "https://www.youtube.com/@drunicusdna" },
    { name: "TikTok", href: "#" },
    { name: "Instagram", href: "#" },
    { name: "Facebook", href: "#" },
    { name: "X", href: "#" },
  ],
};

export const mainNav = [
  { href: "/articles", label: "Articles" },
  { href: "/videos", label: "Videos" },
  { href: "/topics", label: "Health Topics" },
  { href: "/medicines", label: "Medicines" },
  { href: "/myths", label: "Myth Busters" },
  { href: "/practice-notes", label: "Practice Notes" },
  { href: "/ask", label: "Ask a Pro" },
  { href: "/library", label: "Library" },
  { href: "/about", label: "About" },
];

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
