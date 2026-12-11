import type { MedicineGuide, ReviewInfo } from "./types";
import { getPerson } from "./people";

const pending: ReviewInfo = { reviewer: null, reviewedAt: null, nextReviewDue: null };
const WHO = (path: string) => `https://www.who.int/${path}`;

// SAMPLE CONTENT: pending clinical review. General information only; always
// follow the leaflet and the advice of your prescriber or pharmacist.
export const medicines: MedicineGuide[] = [
  {
    slug: "paracetamol",
    name: "Paracetamol",
    alsoKnownAs: "Acetaminophen",
    usedFor: "Mild to moderate pain (headache, toothache, body pains) and fever.",
    howToTake: [
      "Adults: usually 500 mg to 1 g every 4 to 6 hours when needed.",
      "Do not take more than 4 g (eight 500 mg tablets) in 24 hours.",
      "Children's doses depend on age and weight: use a children's formulation and check the label or ask a pharmacist.",
    ],
    sideEffects: ["Side effects are uncommon at normal doses."],
    seekHelp: [
      "If you have taken more than the maximum dose, get medical help immediately, even if you feel well. Liver damage can appear days later.",
    ],
    cautions: [
      "Many cold, flu and pain products already contain paracetamol. Check labels so you do not take a double dose.",
      "Ask a pharmacist first if you have liver problems, drink alcohol regularly or weigh under 50 kg.",
    ],
    references: [{ label: "WHO Model List of Essential Medicines.", url: WHO("groups/expert-committee-on-selection-and-use-of-essential-medicines/essential-medicines-lists") }],
    review: pending,
    author: getPerson("founder") ?? null,
  },
  {
    slug: "artemether-lumefantrine",
    name: "Artemether-lumefantrine",
    alsoKnownAs: "An ACT antimalarial",
    usedFor: "Treating uncomplicated malaria confirmed by a test.",
    howToTake: [
      "Six doses over three days: the second dose 8 hours after the first, then twice a day for the next two days.",
      "Take with food or a drink containing some fat, such as milk, to help absorption.",
      "Finish the full course even if you feel better.",
    ],
    sideEffects: ["Headache, dizziness, loss of appetite, nausea, tiredness."],
    seekHelp: [
      "If you vomit within an hour of a dose, speak to a pharmacist about repeating it.",
      "If you are not improving after 2 to 3 days, or develop any danger sign, go to a hospital.",
    ],
    cautions: [
      "Tell your health worker if you are pregnant, especially in the first trimester.",
      "Some heart and other medicines interact with it. Tell your pharmacist what else you take.",
    ],
    references: [{ label: "WHO guidelines for malaria.", url: WHO("publications/i/item/guidelines-for-malaria") }],
    review: pending,
    author: getPerson("founder") ?? null,
  },
  {
    slug: "oral-rehydration-salts",
    name: "Oral rehydration salts (ORS) and zinc",
    alsoKnownAs: "ORS",
    usedFor: "Preventing and treating dehydration from diarrhoea, especially in children.",
    howToTake: [
      "Mix one sachet with the exact amount of clean water stated on the pack.",
      "Give small, frequent sips after each loose stool, and keep breastfeeding.",
      "For children, zinc is given for 10 to 14 days: 10 mg a day under 6 months, 20 mg a day from 6 months.",
    ],
    sideEffects: ["Occasional vomiting. Wait 10 minutes and continue more slowly."],
    seekHelp: [
      "Get help urgently if a child is very sleepy, cannot drink, has sunken eyes, blood in the stool, or is passing very little urine.",
    ],
    cautions: [
      "Do not add sugar or salt to the mixture.",
      "Make a fresh mixture every 24 hours.",
    ],
    references: [{ label: "WHO. Diarrhoeal disease fact sheet.", url: WHO("news-room/fact-sheets/detail/diarrhoeal-disease") }],
    review: pending,
    author: getPerson("founder") ?? null,
  },
];

export function getMedicine(slug: string) {
  return medicines.find((m) => m.slug === slug);
}
