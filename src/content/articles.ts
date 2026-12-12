import type { Article, ReviewInfo } from "./types";
import { getPerson } from "./people";

// SAMPLE CONTENT for layout previews. Written from WHO guidance but NOT yet
// clinically reviewed: every article shows "Awaiting clinical review" until a
// named reviewer signs it off in the CMS.
const pending: ReviewInfo = { reviewer: null, reviewedAt: null, nextReviewDue: null };

const WHO = (path: string) => `https://www.who.int/${path}`;

export const articles: Article[] = [
  {
    slug: "high-blood-pressure-the-silent-condition",
    title: "High blood pressure: the silent condition you can check in two minutes",
    summary:
      "Many adults with high blood pressure feel completely well. Here is what the numbers mean, why it matters and the simple changes that help.",
    category: "cardiovascular-health",
    tags: ["hypertension", "stroke", "salt", "screening"],
    author: getPerson("editorial-team") ?? null,
    publishedAt: "2026-12-08",
    readMinutes: 4,
    featured: true,
    trending: true,
    body: [
      { type: "p", text: "High blood pressure (hypertension) rarely causes symptoms, which is why it is often called a silent condition. Worldwide, nearly half of adults who have it do not know. Left untreated, it raises the risk of stroke, heart attack, kidney disease and heart failure." },
      { type: "h2", text: "What do the numbers mean?" },
      { type: "p", text: "A reading has two numbers, for example 120/80 mmHg. The top number is the pressure when your heart beats; the bottom number is the pressure between beats. Hypertension is usually diagnosed when readings are 140/90 mmHg or higher on two different days." },
      { type: "h2", text: "Who should check?" },
      { type: "p", text: "Every adult should know their blood pressure. Checks are quick and are offered at health centres, many pharmacies and community screening events. If you are over 40, overweight, have diabetes or a family history of stroke or heart disease, check more often." },
      { type: "h2", text: "Everyday changes that help" },
      { type: "ul", items: [
        "Cut down on salt: less than 5 g a day (about one level teaspoon), including salt already in stock cubes, salted fish and processed foods.",
        "Eat more vegetables, fruit, beans and whole grains.",
        "Be active for at least 150 minutes a week, such as brisk walking.",
        "Avoid tobacco and limit alcohol.",
        "Keep a healthy weight.",
      ] },
      { type: "callout", tone: "warning", text: "If you have been prescribed blood pressure medicine, keep taking it even when you feel well. Do not stop or change the dose without speaking to your doctor or pharmacist." },
    ],
    references: [
      { label: "World Health Organization. Hypertension fact sheet.", url: WHO("news-room/fact-sheets/detail/hypertension") },
      { label: "World Health Organization. Salt reduction fact sheet.", url: WHO("news-room/fact-sheets/detail/salt-reduction") },
    ],
    review: pending,
  },
  {
    slug: "malaria-test-before-you-treat",
    title: "Malaria: why you should test before you treat",
    summary:
      "Not every fever is malaria. A quick test tells you whether antimalarials will help and protects these medicines for the future.",
    category: "infectious-diseases",
    tags: ["malaria", "fever", "rapid diagnostic test", "mosquito nets"],
    author: getPerson("editorial-team") ?? null,
    publishedAt: "2026-12-06",
    readMinutes: 4,
    featured: true,
    trending: true,
    body: [
      { type: "p", text: "In Ghana it is common to treat every fever as malaria. But fever has many causes, including typhoid, urinary infections and viral illnesses. Taking antimalarials when you do not have malaria delays the right treatment and helps resistance develop." },
      { type: "h2", text: "Get tested first" },
      { type: "p", text: "The World Health Organization recommends confirming malaria with a test before treatment. A rapid diagnostic test (RDT) uses a finger-prick of blood and gives a result in about 15 to 20 minutes. Tests are available at health facilities and many licensed pharmacies and chemical shops." },
      { type: "h2", text: "If the test is positive" },
      { type: "p", text: "Uncomplicated malaria is treated with an artemisinin-based combination therapy (ACT), such as artemether-lumefantrine. Take the full course exactly as directed, even if you feel better after the first doses." },
      { type: "h2", text: "Danger signs: go to hospital immediately" },
      { type: "ul", items: [
        "Confusion, extreme sleepiness or fits (convulsions)",
        "Repeated vomiting or being unable to drink",
        "Difficulty breathing",
        "Dark or very little urine, or yellow eyes",
        "Any fever in a baby, a young child or a pregnant woman that is getting worse",
      ] },
      { type: "h2", text: "Prevention" },
      { type: "ul", items: [
        "Sleep under an insecticide-treated mosquito net every night.",
        "Clear standing water around your home.",
        "Pregnant women should attend antenatal care, where preventive malaria treatment is offered.",
      ] },
    ],
    references: [
      { label: "World Health Organization. Malaria fact sheet.", url: WHO("news-room/fact-sheets/detail/malaria") },
      { label: "World Health Organization. WHO guidelines for malaria.", url: WHO("publications/i/item/guidelines-for-malaria") },
    ],
    review: pending,
  },
  {
    slug: "antibiotics-when-they-help-and-when-they-dont",
    title: "Antibiotics: when they help, and when they don't",
    summary:
      "Antibiotics do not work on colds or flu. Using them wrongly makes infections harder to treat for everyone.",
    category: "pharmacy-medication-safety",
    tags: ["antibiotics", "antimicrobial resistance", "self-medication"],
    author: getPerson("editorial-team") ?? null,
    publishedAt: "2026-12-04",
    readMinutes: 3,
    featured: true,
    body: [
      { type: "p", text: "Antibiotics kill bacteria. They do not work against viruses, which cause most colds, coughs, sore throats and flu. Taking them when they are not needed can cause side effects and helps bacteria become resistant." },
      { type: "h2", text: "What is antimicrobial resistance?" },
      { type: "p", text: "When antibiotics are overused or misused, bacteria adapt and the medicines stop working. The World Health Organization lists antimicrobial resistance as one of the top global public health threats." },
      { type: "h2", text: "Using antibiotics safely" },
      { type: "ul", items: [
        "Only take antibiotics recommended by a qualified prescriber.",
        "Take them exactly as instructed: the right dose, at the right times, for as long as advised.",
        "Never share antibiotics or use leftovers from a previous illness.",
        "Ask your pharmacist if you are unsure how to take them or have side effects.",
      ] },
      { type: "callout", tone: "info", text: "Buying antibiotics without a prescription, or from unlicensed sellers, puts you at risk of the wrong medicine, the wrong dose and fake products." },
    ],
    references: [
      { label: "World Health Organization. Antimicrobial resistance fact sheet.", url: WHO("news-room/fact-sheets/detail/antimicrobial-resistance") },
    ],
    review: pending,
  },
  {
    slug: "type-2-diabetes-early-signs",
    title: "Type 2 diabetes: early signs and who should get tested",
    summary:
      "Type 2 diabetes can develop slowly for years. Knowing the signs and your risk helps you catch it early.",
    category: "diabetes-metabolic-health",
    tags: ["diabetes", "blood sugar", "screening"],
    author: getPerson("editorial-team") ?? null,
    publishedAt: "2026-12-02",
    readMinutes: 3,
    trending: true,
    body: [
      { type: "p", text: "Diabetes happens when the body cannot keep blood sugar (glucose) at a healthy level. Type 2 diabetes is the most common form and is linked to excess weight, inactivity and family history." },
      { type: "h2", text: "Possible signs" },
      { type: "ul", items: [
        "Feeling very thirsty and passing urine often",
        "Tiredness",
        "Blurred vision",
        "Cuts or sores that heal slowly, or frequent infections",
        "Unexplained weight loss",
      ] },
      { type: "p", text: "Many people have no signs at all, so testing matters. If you are over 40, overweight, physically inactive or have a parent or sibling with diabetes, ask a health professional about a blood sugar test." },
      { type: "h2", text: "Lowering your risk" },
      { type: "ul", items: [
        "Choose water instead of sugary drinks.",
        "Fill half your plate with vegetables and watch portion sizes of rice, gari and other starches.",
        "Move more: aim for at least 150 minutes of activity a week.",
      ] },
    ],
    references: [
      { label: "World Health Organization. Diabetes fact sheet.", url: WHO("news-room/fact-sheets/detail/diabetes") },
    ],
    review: pending,
  },
  {
    slug: "depression-its-okay-to-talk",
    title: "Depression is a health condition, and it's okay to talk about it",
    summary:
      "Low mood that lasts for weeks is not weakness. Here's how to recognise depression and where to find support.",
    category: "mental-health",
    tags: ["depression", "mental health", "support"],
    author: getPerson("editorial-team") ?? null,
    publishedAt: "2026-11-30",
    readMinutes: 3,
    trending: true,
    body: [
      { type: "p", text: "Depression is a common health condition. It is not a spiritual failing or a sign of weakness, and it can be treated." },
      { type: "h2", text: "Common signs lasting two weeks or more" },
      { type: "ul", items: [
        "Feeling sad, empty or hopeless most of the day",
        "Losing interest in things you used to enjoy",
        "Sleeping much more or much less than usual",
        "Low energy, poor concentration or feeling worthless",
        "Changes in appetite",
      ] },
      { type: "h2", text: "What helps" },
      { type: "p", text: "Talking to someone you trust is a good first step. A doctor, nurse, pharmacist or counsellor can help you find support, which may include talking therapies and, for some people, medicine." },
      { type: "callout", tone: "warning", text: "If you or someone you know is thinking about self-harm or suicide, get help now: go to the nearest hospital or call 112." },
    ],
    references: [
      { label: "World Health Organization. Depressive disorder (depression) fact sheet.", url: WHO("news-room/fact-sheets/detail/depression") },
    ],
    review: pending,
  },
  {
    slug: "antenatal-care-why-every-visit-counts",
    title: "Antenatal care: why every visit counts",
    summary:
      "Regular check-ups in pregnancy protect mother and baby. Here's what to expect and the danger signs never to ignore.",
    category: "maternal-child-health",
    tags: ["pregnancy", "antenatal care", "danger signs"],
    author: getPerson("editorial-team") ?? null,
    publishedAt: "2026-11-28",
    readMinutes: 4,
    body: [
      { type: "p", text: "The World Health Organization recommends at least eight antenatal contacts during pregnancy, with the first in the first 12 weeks. These visits help find and manage problems early." },
      { type: "h2", text: "What happens at antenatal visits" },
      { type: "ul", items: [
        "Checks of your blood pressure, weight and your baby's growth",
        "Blood and urine tests, including for anaemia, HIV and syphilis",
        "Iron and folic acid supplements",
        "Tetanus vaccination and, in malaria areas, preventive malaria treatment",
        "Advice on nutrition, birth planning and breastfeeding",
      ] },
      { type: "h2", text: "Go to a health facility immediately if you have" },
      { type: "ul", items: [
        "Vaginal bleeding",
        "A severe headache, blurred vision or swelling of the face and hands",
        "Fits (convulsions)",
        "Fever or severe abdominal pain",
        "Your baby moving less than usual",
        "Fluid leaking from the vagina",
      ] },
    ],
    references: [
      { label: "World Health Organization. WHO recommendations on antenatal care for a positive pregnancy experience (2016).", url: WHO("publications/i/item/9789241549912") },
    ],
    review: pending,
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export const sortedArticles = [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
