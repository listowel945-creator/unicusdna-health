import Link from "next/link";
import { UserRound, ArrowRight, BadgeCheck, BookOpenCheck, MapPin, MessageCircleQuestion, Pill, ShieldCheck } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui";
import { SearchBox } from "@/components/SearchBox";
import { ArticleCard } from "@/components/ArticleCard";
import { VideoCard } from "@/components/VideoCard";
import { MythCard } from "@/components/MythCard";
import { CategoryIcon } from "@/components/CategoryIcon";
import { NewsletterForm } from "@/components/NewsletterForm";
import { LogoMark } from "@/components/Logo";
import { categories } from "@/content/categories";
import { getArticles, getMedicines, getMyths, getPeople, getVideos } from "@/lib/cms";

const trending = ["Malaria test", "Blood pressure", "Antibiotics", "Diabetes signs", "Pregnancy check-ups", "Mental health"];

export default async function Home() {
  const [sortedArticles, videos, myths, medicines, people] = await Promise.all([getArticles(), getVideos(), getMyths(), getMedicines(), getPeople()]);
  const featuredPicks = sortedArticles.filter((a) => a.featured);
  const featured = (featuredPicks.length ? featuredPicks : sortedArticles).slice(0, 3);
  const recent = sortedArticles.slice(0, 5);
  const pros = people.filter((p) => p.featured).slice(0, 3);

  return (
    <>
      {/* HERO */}
      <section className="dna-grid relative overflow-hidden bg-ink text-white">
        <div className="helix-gradient absolute -right-32 -top-32 h-96 w-96 rounded-full opacity-30 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-40 left-10 h-80 w-80 rounded-full bg-pulse/20 blur-3xl" aria-hidden="true" />
        <Container className="relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs uppercase tracking-widest text-pulse">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Made for Ghana · Built for Africa
            </p>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Health, <span className="helix-text">decoded.</span>
              <br />Clear answers you can trust.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Reviewed health articles, 60-second videos and myth busters from health professionals, in plain language you can act on.
            </p>
            <div className="mt-8 max-w-2xl"><SearchBox /></div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-sm text-white/60">Trending:</span>
              {trending.map((t) => (
                <Link key={t} href={`/search?q=${encodeURIComponent(t)}`} className="rounded-full border border-white/15 px-3 py-1 text-sm text-white/85 hover:border-pulse hover:text-pulse">
                  {t}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="rounded-3xl border border-white/10 bg-ink-800/80 p-6 shadow-2xl shadow-helix/20 backdrop-blur">
              <div className="flex items-center gap-3">
                <LogoMark className="h-10 w-10" />
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-pulse">Myth or fact?</p>
                  <p className="font-bold">Test yourself</p>
                </div>
              </div>
              <p className="mt-5 text-xl font-bold leading-snug">&ldquo;Every fever is malaria.&rdquo;</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <span className="rounded-xl bg-red-500/15 py-3 text-center font-bold text-red-300">Myth ✕</span>
                <span className="rounded-xl bg-white/5 py-3 text-center font-bold text-white/60">Fact</span>
              </div>
              <p className="mt-4 text-sm text-white/70">Fever has many causes. A 15-minute rapid test tells you if it&apos;s malaria.</p>
            </div>
          </div>
        </Container>

        <div className="relative border-t border-white/10 bg-ink-800/60">
          <Container className="grid gap-4 py-5 text-sm text-white/80 sm:grid-cols-3">
            <p className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-pulse" aria-hidden="true" /> Clinically reviewed by named professionals</p>
            <p className="flex items-center gap-2"><BookOpenCheck className="h-5 w-5 text-pulse" aria-hidden="true" /> Referenced to WHO, Ghana Health Service & research</p>
            <p className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-pulse" aria-hidden="true" /> Independent, ad-free and private</p>
          </Container>
        </div>
      </section>

      {/* FEATURED */}
      <Container className="py-14">
        <SectionHeading eyebrow="Featured" title="Start here this week" href="/articles" linkLabel="All articles" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((a, i) => (
            <ArticleCard key={a.slug} article={a} variant={i === 0 ? "feature" : "default"} />
          ))}
        </div>
      </Container>

      {/* CATEGORIES */}
      <section className="bg-white py-14">
        <Container>
          <SectionHeading eyebrow="Explore" title="Popular health topics" href="/topics" linkLabel="All topics" />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/topics/${c.slug}`} className={`flex h-full items-center gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-md ${c.tint}`}>
                  <CategoryIcon name={c.icon} className="h-6 w-6 shrink-0" />
                  <span className="text-sm font-bold leading-tight sm:text-base">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* VIDEOS */}
      <section className="dna-grid bg-ink py-14 text-white">
        <Container>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 font-mono text-xs font-semibold uppercase tracking-widest text-pulse">Watch</p>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Health in 60 seconds</h2>
            </div>
            <Link href="/videos" className="inline-flex items-center gap-1 text-sm font-bold text-pulse hover:underline">
              Video library <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
            {videos.slice(0, 5).map((v) => (
              <div key={v.slug} className="w-56 shrink-0 snap-start sm:w-60"><VideoCard video={v} /></div>
            ))}
          </div>
        </Container>
      </section>

      {/* MYTHS */}
      <Container className="py-14">
        <SectionHeading eyebrow="Myth busters" title="Myth or fact? Check before you share" href="/myths" linkLabel="All myth busters" />
        <div className="grid gap-6 md:grid-cols-3">
          {myths.slice(0, 3).map((m) => <MythCard key={m.slug} myth={m} />)}
        </div>
      </Container>

      {/* RECENT + ASK */}
      <section className="bg-white py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <SectionHeading eyebrow="Latest" title="Recently published" href="/articles" />
            <div className="grid gap-2">
              {recent.map((a) => <ArticleCard key={a.slug} article={a} variant="compact" />)}
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <div className="rounded-3xl bg-helix p-7 text-white">
              <MessageCircleQuestion className="h-10 w-10" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-extrabold">Ask a health professional</h2>
              <p className="mt-2 text-white/90">Send an anonymous question. Selected answers are published to help others with the same worry.</p>
              <Link href="/ask" className="mt-5 inline-block rounded-full bg-glow px-5 py-3 font-bold text-ink hover:brightness-105">Ask a question</Link>
            </div>
            <div className="rounded-3xl border border-slate-200 p-7">
              <Pill className="h-8 w-8 text-helix" aria-hidden="true" />
              <h2 className="mt-3 text-xl font-extrabold">Medicine guides</h2>
              <p className="mt-1 text-slate-600">How to take common medicines safely, written by pharmacists.</p>
              <ul className="mt-4 space-y-2">
                {medicines.map((m) => (
                  <li key={m.slug}>
                    <Link href={`/medicines/${m.slug}`} className="flex items-center justify-between rounded-xl bg-cloud px-4 py-3 font-semibold hover:text-helix">
                      {m.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* PROFESSIONALS */}
      <Container className="py-14">
        <SectionHeading eyebrow="Our experts" title="Health professionals behind the content" href="/about#team" linkLabel="Meet the team" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pros.map((p) => (
            <article key={p.id} className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-helix text-xl font-extrabold text-white">
                {p.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`${p.photoUrl}?w=128&h=128&fit=crop&auto=format`} alt="" className="h-16 w-16 rounded-full object-cover" />
                ) : (
                  <UserRound className="h-7 w-7" aria-hidden="true" />
                )}
              </div>
              <h3 className="mt-4 font-extrabold">{p.name}</h3>
              <p className="text-sm font-semibold text-helix">{p.credentials} · {p.role}</p>
              <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.bio}</p>
            </article>
          ))}
          <Link href="/contact?topic=contribute" className="flex flex-col justify-center rounded-2xl border-2 border-dashed border-helix/40 p-6 text-center hover:border-helix hover:bg-helix-50">
            <p className="text-lg font-extrabold text-helix">Are you a health professional?</p>
            <p className="mt-2 text-sm text-slate-600">Join our contributor network and help millions make better health decisions.</p>
          </Link>
        </div>
      </Container>

      {/* NEWSLETTER */}
      <Container>
        <section className="dna-grid relative overflow-hidden rounded-3xl bg-ink px-6 py-12 text-white sm:px-12">
          <div className="helix-gradient absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-40 blur-3xl" aria-hidden="true" />
          <div className="relative grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Your weekly health digest</h2>
              <p className="mt-2 text-white/80">One short email every week: the most useful articles, a myth busted and a 60-second video.</p>
            </div>
            <NewsletterForm />
          </div>
        </section>
      </Container>
    </>
  );
}
