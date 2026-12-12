import type { Metadata } from "next";
import { UserRound, BadgeCheck, BookOpenCheck, CalendarClock, FileWarning, Scale, UserCheck } from "lucide-react";
import { Container, PageHero } from "@/components/ui";
import { getPeople } from "@/lib/cms";

export const metadata: Metadata = { title: "About us", description: "Our mission, team and editorial standards." };

const standards = [
  { Icon: UserCheck, title: "Named experts", text: "Every clinical article shows who wrote it and their qualifications." },
  { Icon: BadgeCheck, title: "Clinical review", text: "A qualified health professional checks every clinical piece before it is published." },
  { Icon: BookOpenCheck, title: "Trusted sources", text: "We reference WHO, Ghana Health Service, Ghana FDA, NICE, Cochrane and peer-reviewed research." },
  { Icon: CalendarClock, title: "Kept up to date", text: "Articles show when they were last reviewed and are rechecked on a schedule." },
  { Icon: FileWarning, title: "Corrections", text: "Spotted an error? Tell us. We fix mistakes quickly and note what changed." },
  { Icon: Scale, title: "Independent", text: "Sponsors never influence clinical content. Sponsored campaigns are always clearly labelled." },
];

export default async function AboutPage() {
  const people = await getPeople();
  return (
    <>
      <PageHero eyebrow="About" title="Every body is one of a kind." intro="unicusdna exists to make trustworthy health information clear, local and easy to act on, starting in Ghana and growing across Africa." />
      <Container className="space-y-16 py-12">
        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Our mission</h2>
            <p className="mt-4 text-lg text-slate-700">Too much health information is confusing, unreliable or not written for us. We turn the best available evidence into plain-language articles, short videos and myth busters, so people can make better decisions about their health.</p>
          </div>
          <div className="rounded-3xl bg-ink p-8 text-white">
            <p className="font-mono text-xs uppercase tracking-widest text-pulse">The name</p>
            <p className="mt-3 text-lg"><strong>Unicus</strong> is Latin for &ldquo;one of a kind&rdquo;. <strong className="text-pulse">DNA</strong> is what makes each of us unique. Together they say what we believe: health advice should be clear enough for everyone and respectful of each individual.</p>
          </div>
        </section>

        <section id="editorial-policy" className="scroll-mt-24">
          <h2 className="text-3xl font-extrabold tracking-tight">Our editorial standards</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {standards.map(({ Icon, title, text }) => (
              <li key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <Icon className="h-7 w-7 text-helix" aria-hidden="true" />
                <h3 className="mt-3 font-extrabold">{title}</h3>
                <p className="mt-1 text-slate-600">{text}</p>
              </li>
            ))}
          </ul>
          <ol className="mt-8 grid gap-3 rounded-2xl bg-helix-50 p-6 font-semibold sm:grid-cols-4">
            {["Draft", "Clinical review", "Approved", "Published & scheduled for re-review"].map((s, i) => (
              <li key={s} className="flex items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-helix text-sm text-white">{i + 1}</span>{s}</li>
            ))}
          </ol>
        </section>

        <section id="team" className="scroll-mt-24">
          <h2 className="text-3xl font-extrabold tracking-tight">Our team</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {people.map((p) => (
              <li key={p.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-helix text-lg font-extrabold text-white">
                  {p.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`${p.photoUrl}?w=112&h=112&fit=crop&auto=format`} alt="" className="h-14 w-14 rounded-full object-cover" />
                  ) : (
                    <UserRound className="h-7 w-7" aria-hidden="true" />
                  )}
                </div>
                <h3 className="mt-3 font-extrabold">{p.name}</h3>
                <p className="text-sm font-semibold text-helix">{[p.credentials, p.role].filter(Boolean).join(" · ")}</p>
                <p className="mt-2 text-sm text-slate-600">{p.bio}</p>
                {p.placeholder && <p className="mt-2 font-mono text-[11px] uppercase text-amber-700">Profile to be completed</p>}
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
