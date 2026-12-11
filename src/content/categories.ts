import type { Category, CategorySlug } from "./types";

export const categories: Category[] = [
  { slug: "general-medicine", name: "General Medicine", blurb: "Everyday symptoms, check-ups and knowing when to see a doctor.", icon: "Stethoscope", tint: "bg-indigo-50 text-indigo-900" },
  { slug: "pharmacy-medication-safety", name: "Pharmacy & Medication Safety", blurb: "Using medicines safely, side effects and avoiding fake drugs.", icon: "Pill", tint: "bg-violet-50 text-violet-900" },
  { slug: "infectious-diseases", name: "Infectious Diseases", blurb: "Malaria, typhoid, HIV, hepatitis, TB and how to prevent them.", icon: "Bug", tint: "bg-emerald-50 text-emerald-900" },
  { slug: "cardiovascular-health", name: "Cardiovascular Health", blurb: "Blood pressure, cholesterol, stroke and heart health.", icon: "HeartPulse", tint: "bg-rose-50 text-rose-900" },
  { slug: "diabetes-metabolic-health", name: "Diabetes & Metabolic Health", blurb: "Blood sugar, weight and living well with diabetes.", icon: "Droplet", tint: "bg-sky-50 text-sky-900" },
  { slug: "mental-health", name: "Mental Health", blurb: "Stress, depression, anxiety and where to get support.", icon: "Brain", tint: "bg-purple-50 text-purple-900" },
  { slug: "sexual-reproductive-health", name: "Sexual & Reproductive Health", blurb: "Contraception, STIs, fertility and healthy relationships.", icon: "Heart", tint: "bg-pink-50 text-pink-900" },
  { slug: "maternal-child-health", name: "Maternal & Child Health", blurb: "Pregnancy, birth, breastfeeding and children's health.", icon: "Baby", tint: "bg-amber-50 text-amber-900" },
  { slug: "nutrition", name: "Nutrition", blurb: "Eating well with local foods, salt, sugar and healthy portions.", icon: "Apple", tint: "bg-lime-50 text-lime-900" },
  { slug: "fitness-lifestyle", name: "Fitness & Lifestyle", blurb: "Movement, sleep, alcohol, smoking and everyday habits.", icon: "Dumbbell", tint: "bg-teal-50 text-teal-900" },
  { slug: "preventive-healthcare", name: "Preventive Healthcare", blurb: "Screening, vaccines and catching problems early.", icon: "ShieldCheck", tint: "bg-cyan-50 text-cyan-900" },
  { slug: "public-health", name: "Public Health", blurb: "Outbreaks, campaigns and health in our communities.", icon: "Users", tint: "bg-slate-100 text-slate-900" },
];

export function getCategory(slug: CategorySlug | string) {
  return categories.find((c) => c.slug === slug);
}
