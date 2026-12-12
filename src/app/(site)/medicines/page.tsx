import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Pill, ShieldAlert } from "lucide-react";
import { Container, PageHero, SampleNotice } from "@/components/ui";
import { ReviewBadge } from "@/components/ReviewBox";
import { getMedicines } from "@/lib/cms";

export const metadata: Metadata = { title: "Medicines & pharmacy", description: "How to take common medicines safely." };

export default async function MedicinesPage() {
  const medicines = await getMedicines();
  return (
    <>
      <PageHero eyebrow="Pharmacy & medication safety" title="Medicine guides" intro="How to take common medicines safely, what side effects to expect and when to get help. Written by pharmacists." />
      <Container className="py-10">
        <SampleNotice className="mb-8" />
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <ul className="grid gap-4 sm:grid-cols-2">
            {medicines.map((m) => (
              <li key={m.slug}>
                <Link href={`/medicines/${m.slug}`} className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-helix-50 text-helix"><Pill className="h-6 w-6" aria-hidden="true" /></span>
                  <span className="text-xl font-extrabold group-hover:text-helix">{m.name}</span>
                  <span className="text-sm text-slate-600">{m.usedFor}</span>
                  <span className="mt-auto flex items-center justify-between pt-2">
                    <ReviewBadge review={m.review} />
                    <ArrowRight className="h-5 w-5 text-helix" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <aside className="space-y-4">
            <div className="rounded-2xl bg-ink p-6 text-white">
              <ShieldAlert className="h-8 w-8 text-pulse" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-extrabold">Avoid fake medicines</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-white/85">
                <li>Buy from licensed pharmacies and chemical shops.</li>
                <li>Check packaging, seals and expiry dates.</li>
                <li>Look for the Ghana FDA registration number.</li>
                <li>Report suspicious products to the Ghana FDA.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6">
              <AlertTriangle className="h-7 w-7 text-amber-700" aria-hidden="true" />
              <h2 className="mt-2 font-extrabold">Don&apos;t self-medicate</h2>
              <p className="mt-1 text-sm text-slate-700">These guides support, but never replace, advice from your prescriber or pharmacist.</p>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}
