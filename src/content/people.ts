import type { Person } from "./types";

// Placeholder profiles. Replace with real names, photos and registration
// numbers in the CMS (Stage 3). Never publish a placeholder as a real reviewer.
export const people: Person[] = [
  {
    id: "founder",
    name: "Founder & Lead Pharmacist",
    credentials: "MPharm",
    role: "Editor-in-chief and clinical reviewer",
    registration: "Registration details to be added",
    bio: "Practising pharmacist who founded unicusdna to make reliable health information clear and easy to act on for people across Ghana and Africa.",
    canReview: true,
    featured: true,
    placeholder: true,
  },
  {
    id: "contributor-doctor",
    name: "Medical contributor",
    credentials: "MBChB",
    role: "Contributing doctor",
    featured: true,
    bio: "Slot reserved for a Ghana-registered doctor who writes and reviews content in their specialty.",
    placeholder: true,
  },
  {
    id: "contributor-nurse",
    name: "Nursing & midwifery contributor",
    credentials: "RN / RM",
    role: "Contributing nurse-midwife",
    featured: true,
    bio: "Slot reserved for a registered nurse or midwife covering maternal and child health.",
    placeholder: true,
  },
  {
    id: "editorial-team",
    name: "unicusdna Editorial Team",
    credentials: "",
    role: "Health writers",
    bio: "Our writers turn the latest guidance into plain language. Every clinical piece is checked by a qualified reviewer before it goes live.",
  },
];

export function getPerson(id: string | null | undefined) {
  return people.find((p) => p.id === id);
}
