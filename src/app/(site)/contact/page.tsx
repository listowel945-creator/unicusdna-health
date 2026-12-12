import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { Container, PageHero } from "@/components/ui";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us", description: "Get in touch with the unicusdna team." };

export default function ContactPage() {
  const wa = site.whatsappNumber ? `https://wa.me/${site.whatsappNumber}` : "#";
  return (
    <>
      <PageHero eyebrow="Contact" title="Get in touch" intro="Partnerships, contributor applications, media requests or a correction to our content: we'd love to hear from you." />
      <Container className="grid gap-10 py-10 lg:grid-cols-[1.2fr_1fr]">
        <ContactForm />
        <aside className="space-y-4">
          <a href={wa} className="flex items-center gap-4 rounded-2xl bg-[#128C7E] p-6 text-white hover:bg-[#0e7a6e]">
            <MessageCircle className="h-8 w-8" aria-hidden="true" />
            <span><span className="block text-lg font-extrabold">Chat on WhatsApp</span><span className="text-sm text-white/90">{site.whatsappNumber ? "Usually replies within a day" : "Number to be added before launch"}</span></span>
          </a>
          <a href={`mailto:${site.email}`} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 hover:border-helix">
            <Mail className="h-8 w-8 text-helix" aria-hidden="true" />
            <span><span className="block text-lg font-extrabold">Email</span><span className="text-sm text-slate-600">{site.email}</span></span>
          </a>
          <p className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-slate-800"><strong className="text-myth">Medical emergency?</strong> Don&apos;t message us. Call {site.emergencyNumber} or go to the nearest hospital.</p>
        </aside>
      </Container>
    </>
  );
}
