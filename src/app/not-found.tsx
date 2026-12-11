import Link from "next/link";
import { Container } from "@/components/ui";
import { SearchBox } from "@/components/SearchBox";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
    <Header />
    <section className="dna-grid bg-ink text-white">
      <Container className="max-w-2xl py-24 text-center">
        <p className="font-mono text-sm uppercase tracking-widest text-pulse">404</p>
        <h1 className="mt-3 text-4xl font-extrabold">We couldn&apos;t find that page</h1>
        <p className="mt-3 text-white/80">Try a search, or head back to the <Link href="/" className="text-pulse underline">homepage</Link>.</p>
        <div className="mt-8"><SearchBox size="md" /></div>
      </Container>
    </section>
    <Footer />
    </>
  );
}
