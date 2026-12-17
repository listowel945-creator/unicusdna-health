import Link from "next/link";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { site } from "@/lib/site";
import { categories } from "@/content/categories";

export function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white/80">
      <div className="dna-grid">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed">{site.description}</p>
            <ul className="flex flex-wrap gap-2" aria-label="Social media">
              {site.social.map((s) => (
                <li key={s.name}>
                  <a href={s.href} className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold hover:border-pulse hover:text-pulse">
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-pulse">Explore</h2>
            <ul className="space-y-2 text-sm">
              {[["/articles", "Health articles"], ["/videos", "Videos"], ["/topics", "Health topics"], ["/medicines", "Medicines"], ["/myths", "Myth busters"], ["/practice-notes", "Practice notes"], ["/ask", "Ask a health professional"], ["/library", "Reference library"], ["/search", "Search"]].map(([href, label]) => (
                <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-pulse">Popular topics</h2>
            <ul className="space-y-2 text-sm">
              {categories.slice(0, 7).map((c) => (
                <li key={c.slug}><Link href={`/topics/${c.slug}`} className="hover:text-white">{c.name}</Link></li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-widest text-pulse">Weekly health digest</h2>
            <p className="text-sm">One email a week. Clear, reviewed, no spam.</p>
            <NewsletterForm compact />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 text-xs leading-relaxed text-white/60 sm:px-6">
          <p className="rounded-lg border border-glow/30 bg-glow/10 p-3 text-white/85">
            <strong className="text-glow">Medical emergency?</strong> Call {site.emergencyNumber} or go to the nearest hospital.
            Information on this site is for education only and does not replace advice from a qualified health professional. Do not self-diagnose or self-medicate.
          </p>
          <div className="flex flex-col justify-between gap-3 sm:flex-row">
            <p>© {2026} {site.displayName}. All rights reserved.</p>
            <ul className="flex flex-wrap gap-4">
              <li><Link href="/about#editorial-policy" className="hover:text-white">Editorial policy</Link></li>
              <li><Link href="/disclaimer" className="hover:text-white">Medical disclaimer</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
