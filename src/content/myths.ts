import type { Myth } from "./types";

const WHO = (path: string) => `https://www.who.int/${path}`;

// SAMPLE CONTENT: pending clinical review.
export const myths: Myth[] = [
  {
    slug: "antibiotics-cure-colds",
    claim: "Antibiotics cure colds and flu.",
    verdict: "myth",
    explanation: "Colds and flu are caused by viruses. Antibiotics only work against bacteria, so they will not help and can cause side effects and resistance.",
    category: "pharmacy-medication-safety",
    references: [{ label: "WHO. Antimicrobial resistance fact sheet.", url: WHO("news-room/fact-sheets/detail/antimicrobial-resistance") }],
  },
  {
    slug: "every-fever-is-malaria",
    claim: "Every fever is malaria.",
    verdict: "myth",
    explanation: "Fever has many causes, including typhoid, urinary infections and viral illnesses. A rapid test confirms malaria so you get the right treatment.",
    category: "infectious-diseases",
    references: [{ label: "WHO. Malaria fact sheet.", url: WHO("news-room/fact-sheets/detail/malaria") }],
  },
  {
    slug: "sugar-causes-diabetes",
    claim: "Eating sugar causes diabetes.",
    verdict: "partly-true",
    explanation: "Sugar alone does not cause type 1 diabetes. But diets high in sugary drinks and excess calories lead to weight gain, which raises the risk of type 2 diabetes.",
    category: "diabetes-metabolic-health",
    references: [{ label: "WHO. Diabetes fact sheet.", url: WHO("news-room/fact-sheets/detail/diabetes") }],
  },
  {
    slug: "feel-fine-stop-bp-medicine",
    claim: "If I feel fine, I can stop my blood pressure medicine.",
    verdict: "myth",
    explanation: "High blood pressure usually has no symptoms. Feeling well often means the medicine is working. Stopping suddenly can raise your risk of stroke. Talk to your prescriber first.",
    category: "cardiovascular-health",
    references: [{ label: "WHO. Hypertension fact sheet.", url: WHO("news-room/fact-sheets/detail/hypertension") }],
  },
  {
    slug: "mosquito-nets-reduce-malaria",
    claim: "Sleeping under a treated mosquito net every night reduces malaria.",
    verdict: "fact",
    explanation: "Insecticide-treated nets are one of the most effective ways to prevent malaria, especially for young children and pregnant women.",
    category: "infectious-diseases",
    references: [{ label: "WHO. Malaria fact sheet.", url: WHO("news-room/fact-sheets/detail/malaria") }],
  },
  {
    slug: "skin-lightening-creams-safe",
    claim: "Skin-lightening creams from the market are safe to use.",
    verdict: "myth",
    explanation: "Many skin-lightening products contain harmful ingredients such as mercury, strong steroids or hydroquinone. They can cause skin damage, infections and kidney problems.",
    category: "public-health",
    references: [{ label: "WHO. Mercury and health fact sheet.", url: WHO("news-room/fact-sheets/detail/mercury-and-health") }],
  },
];
