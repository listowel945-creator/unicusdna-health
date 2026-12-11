import type { QAndA } from "./types";
import { getPerson } from "./people";

// SAMPLE CONTENT: pending clinical review.
export const qanda: QAndA[] = [
  {
    slug: "paracetamol-and-ibuprofen-together",
    question: "Can I take paracetamol and ibuprofen at the same time?",
    askedBy: "Reader, 20s, Kumasi",
    answer: [
      "Many adults can take paracetamol and ibuprofen together for a short time, because they work in different ways. Keep to the dose limits for each medicine.",
      "Ibuprofen is not suitable for everyone. Ask a pharmacist first if you have stomach ulcers, kidney problems, heart disease, asthma that worsens with painkillers, are pregnant, or take blood thinners or blood pressure medicine.",
    ],
    category: "pharmacy-medication-safety",
    answeredBy: getPerson("founder") ?? null,
  },
  {
    slug: "stop-bp-tablets-normal-readings",
    question: "My blood pressure is now normal. Can I stop my tablets?",
    askedBy: "Reader, 50s, Accra",
    answer: [
      "Please don't stop without talking to your doctor. Normal readings usually mean the medicine is working.",
      "Your prescriber may adjust the dose if your lifestyle changes have made a big difference, but this should be planned and monitored.",
    ],
    category: "cardiovascular-health",
    answeredBy: getPerson("founder") ?? null,
  },
];
